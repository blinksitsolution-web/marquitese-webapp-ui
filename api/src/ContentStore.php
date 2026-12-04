<?php
declare(strict_types=1);

/** Loads and saves the site document into the normalised tables. */
final class ContentStore
{
    private const KNOWN = [
        'version', 'brand', 'settings', 'units', 'timeline', 'values', 'services',
        'courses', 'team', 'testimonials', 'caseStudies', 'media', 'pages',
    ];

    public static function load(PDO $pdo, string $status): array
    {
        self::assertStatus($status);
        $settings = self::one($pdo, 'SELECT * FROM settings WHERE status = ?', [$status]);
        if (!$settings) {
            Response::error('No ' . $status . ' content has been imported yet.', 404);
        }
        $meta = self::one($pdo, 'SELECT * FROM content_meta WHERE status = ?', [$status]) ?: [];
        $brand = decode_json($settings['brand_json']);
        if (!is_array($brand)) {
            $brand = [];
        }

        $doc = [
            'version' => (int) ($meta['version'] ?? 1),
            'brand' => $brand,
            'settings' => [
                'siteName' => $settings['site_name'],
                'tagline' => $settings['tagline'],
                'contact' => [
                    'email' => $settings['contact_email'],
                    'phone' => $settings['contact_phone'],
                    'location' => $settings['contact_location'],
                    'hours' => $settings['contact_hours'],
                ],
                'socials' => array_map(
                    static fn (array $r) => ['name' => $r['name'], 'url' => $r['url']],
                    self::all($pdo, 'SELECT name, url FROM social_links WHERE status = ? ORDER BY sort_order, id', [$status])
                ),
                'seo' => [
                    'title' => $settings['seo_title'],
                    'description' => $settings['seo_description'],
                    'ogImage' => $settings['seo_og_image'],
                    'keywords' => $settings['seo_keywords'],
                ],
                'colors' => [
                    'primary' => $settings['color_primary'],
                    'accent' => $settings['color_accent'],
                ],
                'nav' => array_map(
                    static fn (array $r) => [
                        'label' => $r['label'],
                        'to' => $r['link_to'],
                        'badge' => $r['badge'],
                        'visible' => flag($r['visible']),
                    ],
                    self::all($pdo, 'SELECT label, link_to, badge, visible FROM nav_links WHERE status = ? ORDER BY sort_order, id', [$status])
                ),
                'navCta' => ['label' => $settings['nav_cta_label'], 'to' => $settings['nav_cta_to']],
                'footerNote' => $settings['footer_note'],
            ],
            'units' => array_map(
                static fn (array $r) => [
                    'key' => $r['unit_key'],
                    'name' => $r['name'],
                    'short' => $r['short_name'],
                    'desc' => $r['description'],
                    'focus' => $r['focus'],
                    'to' => $r['link_to'],
                    'status' => $r['unit_status'],
                    'img' => $r['img'],
                    'summary' => $r['summary'],
                ],
                self::all($pdo, 'SELECT * FROM business_units WHERE status = ? ORDER BY sort_order, unit_key', [$status])
            ),
            'timeline' => array_map(
                static fn (array $r) => ['date' => $r['event_date'], 'name' => $r['name'], 'text' => $r['body']],
                self::all($pdo, 'SELECT event_date, name, body FROM timeline_events WHERE status = ? ORDER BY sort_order, id', [$status])
            ),
            'values' => array_map(
                static fn (array $r) => ['name' => $r['name'], 'icon' => $r['icon'], 'text' => $r['body']],
                self::all($pdo, 'SELECT name, icon, body FROM core_values WHERE status = ? ORDER BY sort_order, id', [$status])
            ),
            'services' => self::services($pdo, $status),
            'courses' => self::courses($pdo, $status),
            'team' => array_map(
                static fn (array $r) => [
                    'id' => $r['member_key'],
                    'name' => $r['name'],
                    'role' => $r['role_title'],
                    'photo' => $r['photo'],
                    'bio' => $r['bio'],
                    'visible' => flag($r['visible']),
                ],
                self::all($pdo, 'SELECT * FROM team_members WHERE status = ? ORDER BY sort_order, member_key', [$status])
            ),
            'testimonials' => array_map(
                static fn (array $r) => [
                    'id' => $r['quote_key'],
                    'quote' => $r['quote'],
                    'name' => $r['name'],
                    'role' => $r['role_title'],
                    'company' => $r['company'],
                    'published' => flag($r['published']),
                ],
                self::all($pdo, 'SELECT * FROM testimonials WHERE status = ? ORDER BY sort_order, quote_key', [$status])
            ),
            'caseStudies' => array_map(
                static fn (array $r) => [
                    'id' => $r['case_key'],
                    'title' => $r['title'],
                    'tag' => $r['tag'],
                    'img' => $r['img'],
                    'client' => $r['client'],
                    'brief' => $r['brief'],
                    'results' => $r['results'],
                    'concept' => flag($r['concept']),
                    'status' => $r['publish_status'],
                ],
                self::all($pdo, 'SELECT * FROM case_studies WHERE status = ? ORDER BY sort_order, case_key', [$status])
            ),
            'media' => array_map(
                static fn (array $r) => [
                    'id' => $r['media_key'],
                    'src' => $r['src'],
                    'name' => $r['name'],
                    'alt' => $r['alt'],
                    'w' => (int) $r['width'],
                    'h' => (int) $r['height'],
                    'kb' => (int) $r['kb'],
                    'kind' => $r['kind'],
                    'generated' => flag($r['generated']),
                ],
                self::all($pdo, 'SELECT * FROM media_assets WHERE status = ? ORDER BY sort_order, media_key', [$status])
            ),
            'pages' => self::pages($pdo, $status),
        ];

        $extras = decode_json($meta['extras_json'] ?? null);
        if (is_array($extras)) {
            foreach ($extras as $key => $value) {
                if (!in_array($key, self::KNOWN, true)) {
                    $doc[$key] = $value;
                }
            }
        }
        return $doc;
    }

    public static function publishedAt(PDO $pdo): ?string
    {
        $row = self::one($pdo, 'SELECT published_at FROM content_meta WHERE status = ?', ['published']);
        return iso_from_sql($row['published_at'] ?? null);
    }

    public static function save(PDO $pdo, string $status, array $doc, bool $markPublished = false): void
    {
        self::assertStatus($status);
        foreach (['pages', 'settings', 'services', 'courses', 'team', 'media'] as $key) {
            if (!array_key_exists($key, $doc)) {
                Response::error('Content is missing ' . $key . '.', 422);
            }
        }
        $settings = $doc['settings'];
        if (!is_array($settings) || !is_array($doc['pages'])) {
            Response::error('Content settings and pages must be objects.', 422);
        }

        $pdo->beginTransaction();
        try {
            self::clear($pdo, $status);
            $brand = is_array($doc['brand'] ?? null) ? $doc['brand'] : [];
            $contact = is_array($settings['contact'] ?? null) ? $settings['contact'] : [];
            $seo = is_array($settings['seo'] ?? null) ? $settings['seo'] : [];
            $colors = is_array($settings['colors'] ?? null) ? $settings['colors'] : [];
            $cta = is_array($settings['navCta'] ?? null) ? $settings['navCta'] : [];

            self::insert($pdo, 'INSERT INTO settings (status, site_name, tagline, contact_email, contact_phone, contact_location, contact_hours, seo_title, seo_description, seo_og_image, seo_keywords, color_primary, color_accent, nav_cta_label, nav_cta_to, footer_note, brand_json) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', [
                $status,
                self::clip($settings['siteName'] ?? 'Marqetise', 120),
                self::clip($settings['tagline'] ?? '', 190),
                self::clip($contact['email'] ?? '', 190),
                self::clip($contact['phone'] ?? '', 190),
                self::clip($contact['location'] ?? '', 255),
                self::clip($contact['hours'] ?? '', 190),
                self::clip($seo['title'] ?? '', 190),
                self::clip($seo['description'] ?? '', 500),
                self::clip($seo['ogImage'] ?? '', 255),
                self::clip($seo['keywords'] ?? '', 255),
                self::clip($colors['primary'] ?? '#113DA5', 7),
                self::clip($colors['accent'] ?? '#F36409', 7),
                self::clip($cta['label'] ?? '', 80),
                self::clip($cta['to'] ?? '/contact', 190),
                (string) ($settings['footerNote'] ?? ''),
                json_encode($brand, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ]);

            foreach (array_values($settings['socials'] ?? []) as $i => $row) {
                if (!is_array($row)) {
                    continue;
                }
                self::insert($pdo, 'INSERT INTO social_links (status, name, url, sort_order) VALUES (?,?,?,?)', [
                    $status, self::clip($row['name'] ?? '', 80), self::clip($row['url'] ?? '', 255), $i,
                ]);
            }
            foreach (array_values($settings['nav'] ?? []) as $i => $row) {
                if (!is_array($row)) {
                    continue;
                }
                self::insert($pdo, 'INSERT INTO nav_links (status, label, link_to, badge, visible, sort_order) VALUES (?,?,?,?,?,?)', [
                    $status,
                    self::clip($row['label'] ?? '', 80),
                    self::clip($row['to'] ?? '/', 190),
                    self::clip($row['badge'] ?? '', 40),
                    empty($row['visible']) ? 0 : 1,
                    $i,
                ]);
            }
            foreach (array_values(is_array($doc['units'] ?? null) ? $doc['units'] : []) as $i => $row) {
                if (!is_array($row)) {
                    continue;
                }
                $key = self::clip($row['key'] ?? ('unit-' . $i), 40);
                self::insert($pdo, 'INSERT INTO business_units (status, unit_key, name, short_name, description, focus, link_to, unit_status, img, summary, sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,?)', [
                    $status, $key, self::clip($row['name'] ?? '', 190), self::clip($row['short'] ?? '', 80),
                    (string) ($row['desc'] ?? ''), (string) ($row['focus'] ?? ''), self::clip($row['to'] ?? '', 190),
                    self::clip($row['status'] ?? '', 40), self::clip($row['img'] ?? '', 255), (string) ($row['summary'] ?? ''), $i,
                ]);
            }
            foreach (array_values(is_array($doc['timeline'] ?? null) ? $doc['timeline'] : []) as $i => $row) {
                if (!is_array($row)) {
                    continue;
                }
                self::insert($pdo, 'INSERT INTO timeline_events (status, event_date, name, body, sort_order) VALUES (?,?,?,?,?)', [
                    $status, self::clip($row['date'] ?? '', 80), self::clip($row['name'] ?? '', 120), (string) ($row['text'] ?? ''), $i,
                ]);
            }
            foreach (array_values(is_array($doc['values'] ?? null) ? $doc['values'] : []) as $i => $row) {
                if (!is_array($row)) {
                    continue;
                }
                self::insert($pdo, 'INSERT INTO core_values (status, name, icon, body, sort_order) VALUES (?,?,?,?,?)', [
                    $status, self::clip($row['name'] ?? '', 80), self::clip($row['icon'] ?? 'Sparkles', 64), (string) ($row['text'] ?? ''), $i,
                ]);
            }

            $pageIndex = 0;
            foreach ($doc['pages'] as $slug => $sections) {
                if (!is_string($slug)) {
                    continue;
                }
                self::insert($pdo, 'INSERT INTO pages (status, slug, sort_order) VALUES (?,?,?)', [$status, self::clip($slug, 64), $pageIndex]);
                $pageId = (int) $pdo->lastInsertId();
                $pageIndex++;
                if (!is_array($sections)) {
                    continue;
                }
                $n = 0;
                foreach ($sections as $key => $payload) {
                    if (!is_string($key)) {
                        continue;
                    }
                    $hidden = is_array($payload) && !empty($payload['hidden']) ? 1 : 0;
                    self::insert($pdo, 'INSERT INTO page_sections (page_id, section_key, sort_order, hidden, payload) VALUES (?,?,?,?,?)', [
                        $pageId, self::clip($key, 64), $n, $hidden,
                        json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                    ]);
                    $n++;
                }
            }

            foreach (array_values(is_array($doc['services']) ? $doc['services'] : []) as $i => $svc) {
                if (!is_array($svc)) {
                    continue;
                }
                self::insert($pdo, 'INSERT INTO services (status, slug, icon, title, img, blurb, sort_order) VALUES (?,?,?,?,?,?,?)', [
                    $status, self::clip($svc['slug'] ?? ('service-' . $i), 64), self::clip($svc['icon'] ?? 'Sparkles', 64),
                    self::clip($svc['title'] ?? '', 190), self::clip($svc['img'] ?? '', 255), (string) ($svc['blurb'] ?? ''), $i,
                ]);
                $sid = (int) $pdo->lastInsertId();
                foreach (array_values(is_array($svc['items'] ?? null) ? $svc['items'] : []) as $n => $item) {
                    self::insert($pdo, 'INSERT INTO service_items (service_id, body, sort_order) VALUES (?,?,?)', [$sid, (string) $item, $n]);
                }
            }

            foreach (array_values(is_array($doc['courses']) ? $doc['courses'] : []) as $i => $course) {
                if (!is_array($course)) {
                    continue;
                }
                self::insert($pdo, 'INSERT INTO courses (status, slug, code, title, price, purpose, delivery, duration, img, unit_label, sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,?)', [
                    $status,
                    self::clip($course['slug'] ?? ('course-' . $i), 80),
                    self::clip($course['code'] ?? '', 32),
                    self::clip($course['title'] ?? '', 190),
                    self::clip($course['price'] ?? '', 64),
                    (string) ($course['purpose'] ?? ''),
                    self::clip($course['delivery'] ?? '', 120),
                    self::clip($course['duration'] ?? '', 80),
                    self::clip($course['img'] ?? '', 255),
                    self::clip($course['unitLabel'] ?? 'Week', 32),
                    $i,
                ]);
                $cid = (int) $pdo->lastInsertId();
                foreach (array_values(is_array($course['modules'] ?? null) ? $course['modules'] : []) as $mi => $mod) {
                    if (!is_array($mod)) {
                        continue;
                    }
                    self::insert($pdo, 'INSERT INTO curriculum_modules (course_id, title, sort_order) VALUES (?,?,?)', [
                        $cid, self::clip($mod['title'] ?? '', 190), $mi,
                    ]);
                    $mid = (int) $pdo->lastInsertId();
                    foreach (array_values(is_array($mod['items'] ?? null) ? $mod['items'] : []) as $n => $item) {
                        self::insert($pdo, 'INSERT INTO curriculum_items (module_id, body, sort_order) VALUES (?,?,?)', [$mid, (string) $item, $n]);
                    }
                }
                foreach (array_values(is_array($course['cohorts'] ?? null) ? $course['cohorts'] : []) as $n => $cohort) {
                    if (!is_array($cohort)) {
                        continue;
                    }
                    self::insert($pdo, 'INSERT INTO cohorts (course_id, cohort_key, name, start_on, end_on, mode, seats, cohort_status, sort_order) VALUES (?,?,?,?,?,?,?,?,?)', [
                        $cid, self::clip($cohort['id'] ?? ('c-' . $n), 64), self::clip($cohort['name'] ?? '', 120),
                        self::clip($cohort['start'] ?? '', 40), self::clip($cohort['end'] ?? '', 40),
                        self::clip($cohort['mode'] ?? '', 80), self::clip($cohort['seats'] ?? '', 40),
                        self::clip($cohort['status'] ?? 'Planning', 40), $n,
                    ]);
                }
            }

            foreach (array_values(is_array($doc['team']) ? $doc['team'] : []) as $i => $row) {
                if (!is_array($row)) {
                    continue;
                }
                self::insert($pdo, 'INSERT INTO team_members (status, member_key, name, role_title, photo, bio, visible, sort_order) VALUES (?,?,?,?,?,?,?,?)', [
                    $status, self::clip($row['id'] ?? ('t' . $i), 64), self::clip($row['name'] ?? '', 120),
                    self::clip($row['role'] ?? '', 120), self::clip($row['photo'] ?? '', 255), (string) ($row['bio'] ?? ''),
                    empty($row['visible']) && array_key_exists('visible', $row) ? 0 : 1, $i,
                ]);
            }
            foreach (array_values(is_array($doc['testimonials'] ?? null) ? $doc['testimonials'] : []) as $i => $row) {
                if (!is_array($row)) {
                    continue;
                }
                self::insert($pdo, 'INSERT INTO testimonials (status, quote_key, quote, name, role_title, company, published, sort_order) VALUES (?,?,?,?,?,?,?,?)', [
                    $status, self::clip($row['id'] ?? ('q' . $i), 64), (string) ($row['quote'] ?? ''),
                    self::clip($row['name'] ?? '', 120), self::clip($row['role'] ?? '', 120), self::clip($row['company'] ?? '', 120),
                    empty($row['published']) && array_key_exists('published', $row) ? 0 : 1, $i,
                ]);
            }
            foreach (array_values(is_array($doc['caseStudies'] ?? null) ? $doc['caseStudies'] : []) as $i => $row) {
                if (!is_array($row)) {
                    continue;
                }
                self::insert($pdo, 'INSERT INTO case_studies (status, case_key, title, tag, img, client, brief, results, concept, publish_status, sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,?)', [
                    $status, self::clip($row['id'] ?? ('cs' . $i), 64), self::clip($row['title'] ?? '', 190),
                    self::clip($row['tag'] ?? '', 120), self::clip($row['img'] ?? '', 255), self::clip($row['client'] ?? '', 190),
                    (string) ($row['brief'] ?? ''), (string) ($row['results'] ?? ''), empty($row['concept']) ? 0 : 1,
                    self::clip($row['status'] ?? 'Draft', 40), $i,
                ]);
            }
            foreach (array_values(is_array($doc['media']) ? $doc['media'] : []) as $i => $row) {
                if (!is_array($row)) {
                    continue;
                }
                self::insert($pdo, 'INSERT INTO media_assets (status, media_key, src, name, alt, width, height, kb, kind, `generated`, sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,?)', [
                    $status, self::clip($row['id'] ?? ('m' . $i), 190), (string) ($row['src'] ?? ''),
                    self::clip($row['name'] ?? '', 190), self::clip($row['alt'] ?? '', 500),
                    (int) ($row['w'] ?? 0), (int) ($row['h'] ?? 0), (int) ($row['kb'] ?? 0),
                    self::clip($row['kind'] ?? 'Upload', 40), empty($row['generated']) ? 0 : 1, $i,
                ]);
            }

            $extras = [];
            foreach ($doc as $key => $value) {
                if (!in_array((string) $key, self::KNOWN, true)) {
                    $extras[$key] = $value;
                }
            }
            $publishedAt = $markPublished || $status === 'published' ? gmdate('Y-m-d H:i:s') : null;
            if ($status === 'draft') {
                $publishedAt = null;
            }
            self::insert($pdo, 'INSERT INTO content_meta (status, version, updated_at, published_at, extras_json) VALUES (?,?,?,?,?)', [
                $status,
                (int) ($doc['version'] ?? 1),
                gmdate('Y-m-d H:i:s'),
                $publishedAt,
                $extras ? json_encode($extras, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) : null,
            ]);
            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $e;
        }
    }

    public static function defaultDocument(): array
    {
        $path = dirname(__DIR__, 2) . '/database/content.default.json';
        if (!is_file($path)) {
            Response::error('Default content file is missing on the server.', 500);
        }
        $doc = json_decode((string) file_get_contents($path), true);
        if (!is_array($doc)) {
            Response::error('Default content file is not valid JSON.', 500);
        }
        return $doc;
    }

    private static function services(PDO $pdo, string $status): array
    {
        $rows = self::all($pdo, 'SELECT * FROM services WHERE status = ? ORDER BY sort_order, id', [$status]);
        $out = [];
        foreach ($rows as $row) {
            $items = self::all($pdo, 'SELECT body FROM service_items WHERE service_id = ? ORDER BY sort_order, id', [(int) $row['id']]);
            $out[] = [
                'slug' => $row['slug'],
                'icon' => $row['icon'],
                'title' => $row['title'],
                'img' => $row['img'],
                'blurb' => $row['blurb'],
                'items' => array_map(static fn (array $r) => $r['body'], $items),
            ];
        }
        return $out;
    }

    private static function courses(PDO $pdo, string $status): array
    {
        $rows = self::all($pdo, 'SELECT * FROM courses WHERE status = ? ORDER BY sort_order, id', [$status]);
        $out = [];
        foreach ($rows as $row) {
            $modules = [];
            $mods = self::all($pdo, 'SELECT * FROM curriculum_modules WHERE course_id = ? ORDER BY sort_order, id', [(int) $row['id']]);
            foreach ($mods as $mod) {
                $items = self::all($pdo, 'SELECT body FROM curriculum_items WHERE module_id = ? ORDER BY sort_order, id', [(int) $mod['id']]);
                $modules[] = [
                    'title' => $mod['title'],
                    'items' => array_map(static fn (array $r) => $r['body'], $items),
                ];
            }
            $cohorts = array_map(
                static fn (array $r) => [
                    'id' => $r['cohort_key'],
                    'name' => $r['name'],
                    'start' => $r['start_on'],
                    'end' => $r['end_on'],
                    'mode' => $r['mode'],
                    'seats' => $r['seats'],
                    'status' => $r['cohort_status'],
                ],
                self::all($pdo, 'SELECT * FROM cohorts WHERE course_id = ? ORDER BY sort_order, cohort_key', [(int) $row['id']])
            );
            $out[] = [
                'slug' => $row['slug'],
                'code' => $row['code'],
                'title' => $row['title'],
                'price' => $row['price'],
                'purpose' => $row['purpose'],
                'delivery' => $row['delivery'],
                'duration' => $row['duration'],
                'img' => $row['img'],
                'unitLabel' => $row['unit_label'],
                'modules' => $modules,
                'cohorts' => $cohorts,
            ];
        }
        return $out;
    }

    private static function pages(PDO $pdo, string $status): array
    {
        $pages = [];
        $rows = self::all($pdo, 'SELECT id, slug FROM pages WHERE status = ? ORDER BY sort_order, id', [$status]);
        foreach ($rows as $row) {
            $sections = [];
            $secs = self::all($pdo, 'SELECT section_key, payload FROM page_sections WHERE page_id = ? ORDER BY sort_order, id', [(int) $row['id']]);
            foreach ($secs as $sec) {
                $sections[$sec['section_key']] = decode_json($sec['payload']);
            }
            $pages[$row['slug']] = $sections;
        }
        return $pages;
    }

    private static function clear(PDO $pdo, string $status): void
    {
        $pdo->prepare('DELETE FROM courses WHERE status = ?')->execute([$status]);
        $pdo->prepare('DELETE FROM services WHERE status = ?')->execute([$status]);
        $pdo->prepare('DELETE FROM pages WHERE status = ?')->execute([$status]);
        foreach ([
            'business_units', 'timeline_events', 'core_values', 'team_members', 'testimonials',
            'case_studies', 'media_assets', 'nav_links', 'social_links', 'settings', 'content_meta',
        ] as $table) {
            $pdo->prepare('DELETE FROM ' . $table . ' WHERE status = ?')->execute([$status]);
        }
    }

    private static function assertStatus(string $status): void
    {
        if ($status !== 'draft' && $status !== 'published') {
            Response::error('Unknown content status.', 400);
        }
    }

    private static function clip(mixed $value, int $max): string
    {
        $text = trim((string) $value);
        if (mb_strlen($text) > $max) {
            return mb_substr($text, 0, $max);
        }
        return $text;
    }

    private static function insert(PDO $pdo, string $sql, array $params): void
    {
        $pdo->prepare($sql)->execute($params);
    }

    private static function all(PDO $pdo, string $sql, array $params): array
    {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    private static function one(PDO $pdo, string $sql, array $params): ?array
    {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $row = $stmt->fetch();
        return $row === false ? null : $row;
    }
}
