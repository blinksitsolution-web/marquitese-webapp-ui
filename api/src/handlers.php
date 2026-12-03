<?php
declare(strict_types=1);

function handle_request(PDO $pdo, array $config): void
{
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if ($method === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
    $path = request_path();
    $mutating = !in_array($method, ['GET', 'HEAD', 'OPTIONS'], true);

    if ($method === 'GET' && $path === '/health') {
        $pdo->query('SELECT 1');
        Response::ok(['mode' => 'production', 'php' => PHP_VERSION]);
    }
    if ($method === 'GET' && $path === '/auth/csrf') {
        Response::ok(['token' => $_SESSION['csrf']]);
    }
    if ($method === 'POST' && $path === '/auth/login') {
        Auth::checkCsrf();
        $body = request_json();
        $user = Auth::login($pdo, (string) ($body['email'] ?? ''), (string) ($body['password'] ?? ''));
        Response::ok(['user' => $user]);
    }
    if ($method === 'POST' && $path === '/auth/logout') {
        Auth::checkCsrf();
        Auth::logout();
        Response::ok();
    }
    if ($method === 'GET' && $path === '/auth/me') {
        Response::ok(['user' => Auth::user($pdo)]);
    }
    if ($method === 'POST' && $path === '/auth/password') {
        Auth::checkCsrf();
        $user = Auth::requireUser($pdo);
        $body = request_json();
        $next = (string) ($body['next'] ?? '');
        if (mb_strlen($next) < 8) {
            Response::error('Use at least 8 characters.', 422);
        }
        $stmt = $pdo->prepare('SELECT password_hash FROM admin_users WHERE id = ?');
        $stmt->execute([$user['id']]);
        $hash = (string) $stmt->fetchColumn();
        if (!password_verify((string) ($body['current'] ?? ''), $hash)) {
            Response::error('Current password is not correct.', 422);
        }
        $pdo->prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?')->execute([password_hash($next, PASSWORD_DEFAULT), $user['id']]);
        log_activity($pdo, $user['name'], 'Updated', 'Account password');
        Response::ok();
    }

    if ($method === 'GET' && $path === '/content') {
        Response::ok(['content' => ContentStore::load($pdo, 'published'), 'publishedAt' => ContentStore::publishedAt($pdo)]);
    }
    if ($method === 'GET' && $path === '/content/draft') {
        Auth::requireUser($pdo);
        Response::ok([
            'content' => ContentStore::load($pdo, 'draft'),
            'published' => ContentStore::load($pdo, 'published'),
            'publishedAt' => ContentStore::publishedAt($pdo),
        ]);
    }
    if ($method === 'PUT' && $path === '/content/draft') {
        Auth::checkCsrf();
        $user = Auth::requirePerm($pdo, 'content');
        $body = request_json();
        $doc = $body['content'] ?? $body;
        if (!is_array($doc)) {
            Response::error('Expected a content document.', 422);
        }
        ContentStore::save($pdo, 'draft', $doc);
        Response::ok(['content' => ContentStore::load($pdo, 'draft')]);
    }
    if ($method === 'POST' && $path === '/content/publish') {
        Auth::checkCsrf();
        $user = Auth::requirePerm($pdo, 'publish');
        $doc = ContentStore::load($pdo, 'draft');
        ContentStore::save($pdo, 'published', $doc, true);
        log_activity($pdo, $user['name'], 'Published', 'All pending changes went live');
        Response::ok(['content' => ContentStore::load($pdo, 'published'), 'publishedAt' => ContentStore::publishedAt($pdo)]);
    }
    if ($method === 'POST' && $path === '/content/discard') {
        Auth::checkCsrf();
        Auth::requirePerm($pdo, 'content');
        $doc = ContentStore::load($pdo, 'published');
        ContentStore::save($pdo, 'draft', $doc);
        Response::ok(['content' => ContentStore::load($pdo, 'draft')]);
    }
    if ($method === 'POST' && $path === '/content/reset') {
        Auth::checkCsrf();
        $user = Auth::requirePerm($pdo, 'settings');
        if ($user['role'] !== 'Owner' && $user['role'] !== 'Admin') {
            Response::error('Only an owner or admin can reset content.', 403);
        }
        $doc = ContentStore::defaultDocument();
        ContentStore::save($pdo, 'draft', $doc);
        ContentStore::save($pdo, 'published', $doc, true);
        log_activity($pdo, $user['name'], 'Reset', 'Content restored to the original Marqetise copy');
        Response::ok(['content' => $doc, 'publishedAt' => ContentStore::publishedAt($pdo)]);
    }

    if ($path === '/services' && $method === 'GET') {
        $doc = ContentStore::load($pdo, content_scope($pdo));
        Response::ok(['services' => $doc['services']]);
    }
    if ($path === '/services' && $method === 'POST') {
        Auth::checkCsrf();
        Auth::requirePerm($pdo, 'content');
        $body = request_json();
        $created = null;
        with_draft($pdo, function (array &$doc) use ($body, &$created) {
            $title = field_string($body, 'title', 190, true);
            $slug = slugify((string) ($body['slug'] ?? $title));
            foreach ($doc['services'] as $svc) {
                if (($svc['slug'] ?? '') === $slug) {
                    Response::error('A service with that slug already exists.', 409);
                }
            }
            $created = [
                'slug' => $slug,
                'icon' => field_string($body + ['icon' => 'Sparkles'], 'icon', 64),
                'title' => $title,
                'img' => field_string($body + ['img' => ''], 'img', 255),
                'blurb' => field_string($body + ['blurb' => ''], 'blurb', 2000),
                'items' => string_list($body['items'] ?? []),
            ];
            $doc['services'][] = $created;
        });
        Response::ok(['service' => $created], 201);
    }
    if (preg_match('#^/services/([^/]+)$#', $path, $m)) {
        $slug = rawurldecode($m[1]);
        if ($method === 'GET') {
            $doc = ContentStore::load($pdo, content_scope($pdo));
            Response::ok(['service' => find_or_404($doc['services'], $slug, 'slug', 'Service')]);
        }
        if ($method === 'PUT') {
            Auth::checkCsrf();
            Auth::requirePerm($pdo, 'content');
            $body = request_json();
            $updated = null;
            with_draft($pdo, function (array &$doc) use ($slug, $body, &$updated) {
                $i = index_of($doc['services'], $slug, 'slug');
                if ($i < 0) {
                    Response::error('Service not found.', 404);
                }
                $next = array_merge($doc['services'][$i], array_intersect_key($body, array_flip(['slug', 'icon', 'title', 'img', 'blurb', 'items'])));
                if (isset($next['items'])) {
                    $next['items'] = string_list($next['items']);
                }
                $next['slug'] = slugify((string) $next['slug']);
                $doc['services'][$i] = $next;
                $updated = $next;
            });
            Response::ok(['service' => $updated]);
        }
        if ($method === 'DELETE') {
            Auth::checkCsrf();
            Auth::requirePerm($pdo, 'content');
            with_draft($pdo, function (array &$doc) use ($slug) {
                $before = count($doc['services']);
                $doc['services'] = array_values(array_filter($doc['services'], static fn ($s) => ($s['slug'] ?? '') !== $slug));
                if (count($doc['services']) === $before) {
                    Response::error('Service not found.', 404);
                }
            });
            Response::ok();
        }
    }

    if ($path === '/courses' && $method === 'GET') {
        $doc = ContentStore::load($pdo, content_scope($pdo));
        Response::ok(['courses' => $doc['courses']]);
    }
    if ($path === '/courses' && $method === 'POST') {
        Auth::checkCsrf();
        Auth::requirePerm($pdo, 'content');
        $body = request_json();
        $created = null;
        with_draft($pdo, function (array &$doc) use ($body, &$created) {
            $title = field_string($body, 'title', 190, true);
            $slug = slugify((string) ($body['slug'] ?? $title));
            foreach ($doc['courses'] as $course) {
                if (($course['slug'] ?? '') === $slug) {
                    Response::error('A course with that slug already exists.', 409);
                }
            }
            $created = course_from_body($body, [
                'slug' => $slug,
                'code' => 'NEW',
                'title' => $title,
                'price' => '',
                'purpose' => '',
                'delivery' => 'Online',
                'duration' => '',
                'img' => '/img/course-dm.webp',
                'unitLabel' => 'Week',
                'modules' => [],
                'cohorts' => [],
            ]);
            $doc['courses'][] = $created;
        });
        Response::ok(['course' => $created], 201);
    }
    if (preg_match('#^/courses/([^/]+)$#', $path, $m)) {
        $slug = rawurldecode($m[1]);
        if ($method === 'GET') {
            $doc = ContentStore::load($pdo, content_scope($pdo));
            Response::ok(['course' => find_or_404($doc['courses'], $slug, 'slug', 'Course')]);
        }
        if ($method === 'PUT') {
            Auth::checkCsrf();
            Auth::requirePerm($pdo, 'content');
            $body = request_json();
            $updated = null;
            with_draft($pdo, function (array &$doc) use ($slug, $body, &$updated) {
                $i = index_of($doc['courses'], $slug, 'slug');
                if ($i < 0) {
                    Response::error('Course not found.', 404);
                }
                $updated = course_from_body($body, $doc['courses'][$i]);
                $doc['courses'][$i] = $updated;
            });
            Response::ok(['course' => $updated]);
        }
        if ($method === 'DELETE') {
            Auth::checkCsrf();
            Auth::requirePerm($pdo, 'content');
            with_draft($pdo, function (array &$doc) use ($slug) {
                $before = count($doc['courses']);
                $doc['courses'] = array_values(array_filter($doc['courses'], static fn ($c) => ($c['slug'] ?? '') !== $slug));
                if (count($doc['courses']) === $before) {
                    Response::error('Course not found.', 404);
                }
            });
            Response::ok();
        }
    }
    if (preg_match('#^/courses/([^/]+)/cohorts(?:/([^/]+))?$#', $path, $m)) {
        $slug = rawurldecode($m[1]);
        $cohortId = isset($m[2]) ? rawurldecode($m[2]) : null;
        if ($method === 'GET' && $cohortId === null) {
            $doc = ContentStore::load($pdo, content_scope($pdo));
            $course = find_or_404($doc['courses'], $slug, 'slug', 'Course');
            Response::ok(['cohorts' => $course['cohorts'] ?? []]);
        }
        Auth::checkCsrf();
        Auth::requirePerm($pdo, 'content');
        $body = request_json();
        $saved = null;
        with_draft($pdo, function (array &$doc) use ($slug, $cohortId, $method, $body, &$saved) {
            $i = index_of($doc['courses'], $slug, 'slug');
            if ($i < 0) {
                Response::error('Course not found.', 404);
            }
            $cohorts = array_values($doc['courses'][$i]['cohorts'] ?? []);
            if ($method === 'POST') {
                $saved = [
                    'id' => field_string($body + ['id' => 'c-' . bin2hex(random_bytes(3))], 'id', 64),
                    'name' => field_string($body, 'name', 120, true),
                    'start' => field_string($body + ['start' => ''], 'start', 40),
                    'end' => field_string($body + ['end' => ''], 'end', 40),
                    'mode' => field_string($body + ['mode' => ''], 'mode', 80),
                    'seats' => field_string($body + ['seats' => ''], 'seats', 40),
                    'status' => field_string($body + ['status' => 'Planning'], 'status', 40),
                ];
                $cohorts[] = $saved;
            } elseif ($method === 'PUT' || $method === 'DELETE') {
                $j = index_of($cohorts, (string) $cohortId, 'id');
                if ($j < 0) {
                    Response::error('Cohort not found.', 404);
                }
                if ($method === 'DELETE') {
                    array_splice($cohorts, $j, 1);
                } else {
                    $cohorts[$j] = array_merge($cohorts[$j], array_intersect_key($body, array_flip(['name', 'start', 'end', 'mode', 'seats', 'status'])));
                    $saved = $cohorts[$j];
                }
            } else {
                Response::error('Method not allowed.', 405);
            }
            $doc['courses'][$i]['cohorts'] = array_values($cohorts);
        });
        Response::ok($saved ? ['cohort' => $saved] : []);
    }

    if ($path === '/team' && $method === 'GET') {
        Response::ok(['team' => ContentStore::load($pdo, content_scope($pdo))['team']]);
    }
    if (preg_match('#^/team(?:/([^/]+))?$#', $path, $m) && $path !== '/team') {
        collection_item($pdo, 'team', 'id', rawurldecode($m[1]), $method, ['name', 'role', 'photo', 'bio', 'visible']);
    }
    if ($path === '/team' && $method === 'POST') {
        collection_create($pdo, 'team', 'id', 't', ['name', 'role', 'photo', 'bio', 'visible'], ['name' => '', 'role' => '', 'photo' => '', 'bio' => '', 'visible' => true]);
    }

    if ($path === '/testimonials' && $method === 'GET') {
        Response::ok(['testimonials' => ContentStore::load($pdo, content_scope($pdo))['testimonials']]);
    }
    if ($path === '/testimonials' && $method === 'POST') {
        collection_create($pdo, 'testimonials', 'id', 'q', ['quote', 'name', 'role', 'company', 'published'], ['quote' => '', 'name' => '', 'role' => '', 'company' => '', 'published' => true]);
    }
    if (preg_match('#^/testimonials/([^/]+)$#', $path, $m)) {
        collection_item($pdo, 'testimonials', 'id', rawurldecode($m[1]), $method, ['quote', 'name', 'role', 'company', 'published']);
    }

    if ($path === '/case-studies' && $method === 'GET') {
        Response::ok(['caseStudies' => ContentStore::load($pdo, content_scope($pdo))['caseStudies']]);
    }
    if ($path === '/case-studies' && $method === 'POST') {
        collection_create($pdo, 'caseStudies', 'id', 'cs', ['title', 'tag', 'img', 'client', 'brief', 'results', 'concept', 'status'], [
            'title' => 'New case study', 'tag' => '', 'img' => '', 'client' => '', 'brief' => '', 'results' => '', 'concept' => true, 'status' => 'Draft',
        ]);
    }
    if (preg_match('#^/case-studies/([^/]+)$#', $path, $m)) {
        collection_item($pdo, 'caseStudies', 'id', rawurldecode($m[1]), $method, ['title', 'tag', 'img', 'client', 'brief', 'results', 'concept', 'status']);
    }

    if ($path === '/media' && $method === 'GET') {
        Response::ok(['media' => ContentStore::load($pdo, content_scope($pdo))['media']]);
    }
    if ($path === '/media/upload' && $method === 'POST') {
        Auth::checkCsrf();
        Auth::requirePerm($pdo, 'media');
        Response::ok(['media' => store_upload($pdo, $config)], 201);
    }
    if (preg_match('#^/media/([^/]+)$#', $path, $m)) {
        $id = rawurldecode($m[1]);
        if ($method === 'PUT') {
            Auth::checkCsrf();
            Auth::requirePerm($pdo, 'media');
            $body = request_json();
            $updated = null;
            with_draft($pdo, function (array &$doc) use ($id, $body, &$updated) {
                $i = index_of($doc['media'], $id, 'id');
                if ($i < 0) {
                    Response::error('Media not found.', 404);
                }
                if (array_key_exists('alt', $body)) {
                    $doc['media'][$i]['alt'] = field_string(['alt' => (string) $body['alt']], 'alt', 500);
                }
                $updated = $doc['media'][$i];
            });
            Response::ok(['media' => $updated]);
        }
        if ($method === 'DELETE') {
            Auth::checkCsrf();
            Auth::requirePerm($pdo, 'media');
            with_draft($pdo, function (array &$doc) use ($id) {
                $before = count($doc['media']);
                $doc['media'] = array_values(array_filter($doc['media'], static fn ($item) => (string) ($item['id'] ?? '') !== $id));
                if (count($doc['media']) === $before) {
                    Response::error('Media not found.', 404);
                }
            });
            Response::ok();
        }
    }

    booking_handle($pdo, $method, $path);

    if ($path === '/submissions' && $method === 'GET') {
        Auth::requireRead($pdo, 'submissions');
        Response::ok(['submissions' => list_submissions($pdo)]);
    }
    if ($path === '/submissions' && $method === 'POST') {
        if ($mutating) {
            Auth::checkCsrf();
        }
        $body = request_json();
        $sub = insert_submission($pdo, $body, false);
        Response::ok(['submission' => $sub], 201);
    }
    if (preg_match('#^/submissions/(\d+)$#', $path, $m)) {
        Auth::checkCsrf();
        Auth::requirePerm($pdo, 'submissions');
        $id = (int) $m[1];
        if ($method === 'PATCH' || $method === 'PUT') {
            $body = request_json();
            $status = (string) ($body['status'] ?? '');
            if (!in_array($status, ['New', 'Read', 'Replied', 'Archived'], true)) {
                Response::error('Unknown status.', 422);
            }
            $stmt = $pdo->prepare('UPDATE submissions SET status = ? WHERE id = ?');
            $stmt->execute([$status, $id]);
            if ($stmt->rowCount() === 0 && !submission_exists($pdo, $id)) {
                Response::error('Submission not found.', 404);
            }
            Response::ok(['submission' => find_submission($pdo, $id)]);
        }
        if ($method === 'DELETE') {
            $stmt = $pdo->prepare('DELETE FROM submissions WHERE id = ?');
            $stmt->execute([$id]);
            if ($stmt->rowCount() === 0) {
                Response::error('Submission not found.', 404);
            }
            Response::ok();
        }
    }

    if ($path === '/settings' && $method === 'GET') {
        $doc = ContentStore::load($pdo, content_scope($pdo));
        Response::ok(['settings' => $doc['settings'], 'brand' => $doc['brand']]);
    }
    if ($path === '/settings' && $method === 'PUT') {
        Auth::checkCsrf();
        Auth::requirePerm($pdo, 'settings');
        $body = request_json();
        with_draft($pdo, function (array &$doc) use ($body) {
            if (isset($body['settings']) && is_array($body['settings'])) {
                $doc['settings'] = $body['settings'];
            }
            if (isset($body['brand']) && is_array($body['brand'])) {
                $doc['brand'] = $body['brand'];
            }
        });
        $doc = ContentStore::load($pdo, 'draft');
        Response::ok(['settings' => $doc['settings'], 'brand' => $doc['brand']]);
    }

    if ($path === '/roles' && $method === 'GET') {
        Auth::requireUser($pdo);
        $rows = $pdo->query('SELECT name, description, permissions FROM roles ORDER BY id')->fetchAll();
        $roles = array_map(static function (array $r) {
            $perms = decode_json($r['permissions']);
            return ['name' => $r['name'], 'desc' => $r['description'], 'perms' => is_array($perms) ? $perms : []];
        }, $rows);
        Response::ok(['roles' => $roles]);
    }
    if ($path === '/users' && $method === 'GET') {
        $user = Auth::requireRead($pdo, 'users');
        Response::ok(['users' => list_users($pdo, $user['id'])]);
    }
    if ($path === '/users' && $method === 'POST') {
        Auth::checkCsrf();
        $actor = Auth::requirePerm($pdo, 'users');
        $body = request_json();
        $email = mb_strtolower(field_string($body, 'email', 190, true));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            Response::error('Enter a valid email.', 422);
        }
        $role = field_string($body, 'role', 40, true);
        if ($role === 'Owner') {
            Response::error('The owner role can’t be assigned here.', 422);
        }
        $roleId = role_id($pdo, $role);
        $name = field_string($body + ['name' => strstr($email, '@', true) ?: $email], 'name', 120);
        $pdo->prepare('INSERT INTO admin_users (name, email, password_hash, role_id, status, is_demo) VALUES (?,?,?,?,?,0)')
            ->execute([$name, $email, '!', $roleId, 'Invited']);
        log_activity($pdo, $actor['name'], 'Invited', $email);
        Response::ok(['user' => find_user($pdo, (int) $pdo->lastInsertId(), $actor['id'])], 201);
    }
    if (preg_match('#^/users/(\d+)$#', $path, $m)) {
        Auth::checkCsrf();
        $actor = Auth::requirePerm($pdo, 'users');
        $id = (int) $m[1];
        $existing = find_user($pdo, $id, $actor['id']);
        if (!$existing) {
            Response::error('User not found.', 404);
        }
        if ($method === 'PUT' || $method === 'PATCH') {
            $body = request_json();
            if (isset($body['role'])) {
                $role = field_string($body, 'role', 40, true);
                if ($existing['role'] === 'Owner' && $role !== 'Owner') {
                    Response::error('The owner role can’t be changed here.', 422);
                }
                if ($role === 'Owner') {
                    Response::error('The owner role can’t be assigned here.', 422);
                }
                $pdo->prepare('UPDATE admin_users SET role_id = ? WHERE id = ?')->execute([role_id($pdo, $role), $id]);
            }
            if (isset($body['status'])) {
                $status = (string) $body['status'];
                if (!in_array($status, ['Active', 'Invited', 'Disabled'], true)) {
                    Response::error('Unknown status.', 422);
                }
                $pdo->prepare('UPDATE admin_users SET status = ? WHERE id = ?')->execute([$status, $id]);
            }
            if (isset($body['name'])) {
                $pdo->prepare('UPDATE admin_users SET name = ? WHERE id = ?')->execute([field_string($body, 'name', 120, true), $id]);
            }
            Response::ok(['user' => find_user($pdo, $id, $actor['id'])]);
        }
        if ($method === 'DELETE') {
            if ($id === $actor['id']) {
                Response::error('You can’t remove your own account.', 422);
            }
            if ($existing['role'] === 'Owner') {
                Response::error('The owner account can’t be removed.', 422);
            }
            $pdo->prepare('DELETE FROM admin_users WHERE id = ?')->execute([$id]);
            Response::ok();
        }
    }

    if ($path === '/activity' && $method === 'GET') {
        Auth::requireUser($pdo);
        Response::ok(['activity' => list_activity($pdo)]);
    }
    if ($path === '/activity' && $method === 'POST') {
        Auth::checkCsrf();
        $user = Auth::requirePerm($pdo, 'content');
        $body = request_json();
        $action = field_string($body + ['action' => 'Edited'], 'action', 40);
        $target = field_string($body, 'target', 255, true);
        log_activity($pdo, $user['name'], $action, $target);
        Response::ok(['activity' => list_activity($pdo)], 201);
    }

    Response::error('Not found.', 404);
}

function content_scope(PDO $pdo): string
{
    return Auth::user($pdo) ? 'draft' : 'published';
}

function with_draft(PDO $pdo, callable $fn): void
{
    $doc = ContentStore::load($pdo, 'draft');
    $fn($doc);
    ContentStore::save($pdo, 'draft', $doc);
}

function index_of(array $list, string $value, string $key): int
{
    foreach ($list as $i => $row) {
        if (is_array($row) && (string) ($row[$key] ?? '') === $value) {
            return (int) $i;
        }
    }
    return -1;
}

function find_or_404(array $list, string $value, string $key, string $label): array
{
    $i = index_of($list, $value, $key);
    if ($i < 0) {
        Response::error($label . ' not found.', 404);
    }
    return $list[$i];
}

function slugify(string $value): string
{
    $value = strtolower(trim($value));
    $value = preg_replace('/[^a-z0-9]+/', '-', $value) ?? '';
    $value = trim($value, '-');
    return $value !== '' ? substr($value, 0, 80) : 'item';
}

function string_list(mixed $items): array
{
    if (!is_array($items)) {
        return [];
    }
    $out = [];
    foreach ($items as $item) {
        $text = trim((string) $item);
        if ($text !== '') {
            $out[] = mb_substr($text, 0, 2000);
        }
    }
    return $out;
}

function course_from_body(array $body, array $base): array
{
    $next = array_merge($base, array_intersect_key($body, array_flip([
        'slug', 'code', 'title', 'price', 'purpose', 'delivery', 'duration', 'img', 'unitLabel', 'modules', 'cohorts',
    ])));
    $next['slug'] = slugify((string) ($next['slug'] ?? 'course'));
    $next['code'] = mb_substr((string) ($next['code'] ?? ''), 0, 32);
    $next['title'] = mb_substr((string) ($next['title'] ?? ''), 0, 190);
    $next['price'] = mb_substr((string) ($next['price'] ?? ''), 0, 64);
    $next['unitLabel'] = mb_substr((string) ($next['unitLabel'] ?? 'Week'), 0, 32);
    $modules = [];
    foreach (array_values(is_array($next['modules'] ?? null) ? $next['modules'] : []) as $mod) {
        if (!is_array($mod)) {
            continue;
        }
        $modules[] = [
            'title' => mb_substr((string) ($mod['title'] ?? ''), 0, 190),
            'items' => string_list($mod['items'] ?? []),
        ];
    }
    $next['modules'] = $modules;
    $cohorts = [];
    foreach (array_values(is_array($next['cohorts'] ?? null) ? $next['cohorts'] : []) as $n => $cohort) {
        if (!is_array($cohort)) {
            continue;
        }
        $cohorts[] = [
            'id' => mb_substr((string) ($cohort['id'] ?? ('c-' . $n)), 0, 64),
            'name' => mb_substr((string) ($cohort['name'] ?? ''), 0, 120),
            'start' => mb_substr((string) ($cohort['start'] ?? ''), 0, 40),
            'end' => mb_substr((string) ($cohort['end'] ?? ''), 0, 40),
            'mode' => mb_substr((string) ($cohort['mode'] ?? ''), 0, 80),
            'seats' => mb_substr((string) ($cohort['seats'] ?? ''), 0, 40),
            'status' => mb_substr((string) ($cohort['status'] ?? 'Planning'), 0, 40),
        ];
    }
    $next['cohorts'] = $cohorts;
    return $next;
}

function collection_create(PDO $pdo, string $bucket, string $idKey, string $prefix, array $fields, array $defaults): never
{
    Auth::checkCsrf();
    Auth::requirePerm($pdo, 'content');
    $body = request_json();
    $created = null;
    with_draft($pdo, function (array &$doc) use ($bucket, $idKey, $prefix, $fields, $defaults, $body, &$created) {
        $row = $defaults;
        $row[$idKey] = $prefix . bin2hex(random_bytes(4));
        foreach ($fields as $field) {
            if (array_key_exists($field, $body)) {
                $row[$field] = $body[$field];
            }
        }
        $doc[$bucket][] = $row;
        $created = $row;
    });
    Response::ok([$bucket === 'caseStudies' ? 'caseStudy' : rtrim($bucket, 's') => $created], 201);
}

function collection_item(PDO $pdo, string $bucket, string $idKey, string $id, string $method, array $fields): never
{
    if ($method === 'GET') {
        $doc = ContentStore::load($pdo, content_scope($pdo));
        $label = ucfirst($bucket);
        Response::ok(['item' => find_or_404($doc[$bucket], $id, $idKey, $label)]);
    }
    Auth::checkCsrf();
    Auth::requirePerm($pdo, 'content');
    $body = $method === 'DELETE' ? [] : request_json();
    $updated = null;
    with_draft($pdo, function (array &$doc) use ($bucket, $idKey, $id, $method, $fields, $body, &$updated) {
        $i = index_of($doc[$bucket], $id, $idKey);
        if ($i < 0) {
            Response::error('Not found.', 404);
        }
        if ($method === 'DELETE') {
            array_splice($doc[$bucket], $i, 1);
            $doc[$bucket] = array_values($doc[$bucket]);
            return;
        }
        if ($method !== 'PUT' && $method !== 'PATCH') {
            Response::error('Method not allowed.', 405);
        }
        foreach ($fields as $field) {
            if (array_key_exists($field, $body)) {
                $doc[$bucket][$i][$field] = $body[$field];
            }
        }
        $updated = $doc[$bucket][$i];
    });
    Response::ok($updated ? ['item' => $updated] : []);
}

function insert_submission(PDO $pdo, array $body, bool $demo): array
{
    $type = (string) ($body['type'] ?? '');
    if (!in_array($type, ['contact', 'waitlist'], true)) {
        Response::error('Type must be contact or waitlist.', 422);
    }
    $name = field_string($body, 'name', 120, true);
    $email = field_string($body, 'email', 190, true);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        Response::error('Enter a valid email.', 422);
    }
    $attempts = $_SESSION['form_posts'] ?? [];
    $now = time();
    $attempts = array_values(array_filter(is_array($attempts) ? $attempts : [], static fn ($t) => is_int($t) && $t > $now - 3600));
    if (count($attempts) >= 30) {
        Response::error('Too many messages from this session. Try again later.', 429);
    }
    $attempts[] = $now;
    $_SESSION['form_posts'] = $attempts;
    $pdo->prepare('INSERT INTO submissions (type, name, email, phone, company, interest, message, status, is_demo, created_at) VALUES (?,?,?,?,?,?,?,"New",?,UTC_TIMESTAMP())')
        ->execute([
            $type,
            $name,
            $email,
            field_string($body + ['phone' => ''], 'phone', 40),
            field_string($body + ['company' => ''], 'company', 190),
            field_string($body + ['interest' => ''], 'interest', 80),
            field_string($body + ['message' => ''], 'message', 5000),
            $demo ? 1 : 0,
        ]);
    return find_submission($pdo, (int) $pdo->lastInsertId());
}

function list_submissions(PDO $pdo): array
{
    $rows = $pdo->query('SELECT * FROM submissions ORDER BY created_at DESC, id DESC LIMIT 500')->fetchAll();
    return array_map('shape_submission', $rows);
}

function find_submission(PDO $pdo, int $id): array
{
    $stmt = $pdo->prepare('SELECT * FROM submissions WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) {
        Response::error('Submission not found.', 404);
    }
    return shape_submission($row);
}

function submission_exists(PDO $pdo, int $id): bool
{
    $stmt = $pdo->prepare('SELECT 1 FROM submissions WHERE id = ?');
    $stmt->execute([$id]);
    return (bool) $stmt->fetchColumn();
}

function shape_submission(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'type' => $row['type'],
        'date' => iso_from_sql($row['created_at']),
        'status' => $row['status'],
        'name' => $row['name'],
        'email' => $row['email'],
        'phone' => $row['phone'],
        'company' => $row['company'],
        'interest' => $row['interest'],
        'message' => $row['message'] ?? '',
        'demo' => flag($row['is_demo']),
    ];
}

function list_users(PDO $pdo, int $youId): array
{
    $rows = $pdo->query(
        'SELECT u.id, u.name, u.email, u.status, u.is_demo, u.last_login_at, r.name AS role, r.permissions
         FROM admin_users u JOIN roles r ON r.id = u.role_id ORDER BY u.id'
    )->fetchAll();
    return array_map(static fn (array $row) => Auth::shape($row, $youId), $rows);
}

function find_user(PDO $pdo, int $id, int $youId): ?array
{
    $stmt = $pdo->prepare(
        'SELECT u.id, u.name, u.email, u.status, u.is_demo, u.last_login_at, r.name AS role, r.permissions
         FROM admin_users u JOIN roles r ON r.id = u.role_id WHERE u.id = ?'
    );
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    return $row ? Auth::shape($row, $youId) : null;
}

function role_id(PDO $pdo, string $name): int
{
    $stmt = $pdo->prepare('SELECT id FROM roles WHERE name = ?');
    $stmt->execute([$name]);
    $id = $stmt->fetchColumn();
    if (!$id) {
        Response::error('Unknown role.', 422);
    }
    return (int) $id;
}

function list_activity(PDO $pdo): array
{
    $rows = $pdo->query('SELECT id, actor, action, target, created_at FROM activity_log ORDER BY created_at DESC, id DESC LIMIT 60')->fetchAll();
    return array_map(static fn (array $r) => [
        'id' => (int) $r['id'],
        'at' => iso_from_sql($r['created_at']),
        'who' => $r['actor'],
        'action' => $r['action'],
        'target' => $r['target'],
    ], $rows);
}

function log_activity(PDO $pdo, string $actor, string $action, string $target): void
{
    $pdo->prepare('INSERT INTO activity_log (actor, action, target, created_at) VALUES (?,?,?,UTC_TIMESTAMP())')
        ->execute([mb_substr($actor, 0, 120), mb_substr($action, 0, 40), mb_substr($target, 0, 255)]);
}

function store_upload(PDO $pdo, array $config): array
{
    if (empty($_FILES['file']) || !is_array($_FILES['file'])) {
        Response::error('Choose an image to upload.', 422);
    }
    $file = $_FILES['file'];
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        Response::error('The upload did not complete.', 422);
    }
    $max = (int) ($config['max_upload_bytes'] ?? 5000000);
    if (($file['size'] ?? 0) > $max) {
        Response::error('Image must be under 5 MB.', 422);
    }
    $tmp = (string) $file['tmp_name'];
    $info = @getimagesize($tmp);
    $allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];
    $mime = is_array($info) ? ($info['mime'] ?? '') : '';
    if (!isset($allowed[$mime])) {
        Response::error('Upload a JPEG, PNG, WebP or GIF.', 422);
    }
    $dir = dirname(__DIR__) . '/uploads';
    if (!is_dir($dir) && !mkdir($dir, 0775, true) && !is_dir($dir)) {
        Response::error('Upload folder is not writable.', 500);
    }
    $id = 'up-' . bin2hex(random_bytes(6));
    $filename = $id . '.' . $allowed[$mime];
    $dest = $dir . '/' . $filename;
    if (!move_uploaded_file($tmp, $dest)) {
        Response::error('Could not store the upload.', 500);
    }
    $urlBase = rtrim((string) ($config['upload_url'] ?? '/api/uploads'), '/');
    return [
        'id' => $id,
        'src' => $urlBase . '/' . $filename,
        'name' => $filename,
        'alt' => '',
        'w' => (int) ($info[0] ?? 0),
        'h' => (int) ($info[1] ?? 0),
        'kb' => (int) max(1, round(filesize($dest) / 1024)),
        'kind' => 'Upload',
        'generated' => false,
    ];
}
