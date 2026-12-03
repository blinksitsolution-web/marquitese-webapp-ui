<?php
declare(strict_types=1);

function booking_handle(PDO $pdo, string $method, string $path): bool
{
    if ($method === 'GET' && $path === '/booking/settings') {
        Response::ok(['settings' => booking_settings($pdo)]);
    }
    if ($method === 'PUT' && $path === '/booking/settings') {
        Auth::checkCsrf();
        Auth::requirePerm($pdo, 'settings');
        $saved = booking_save_settings($pdo, request_json());
        Response::ok(['settings' => $saved]);
    }
    if ($method === 'GET' && $path === '/booking/availability') {
        $date = (string) ($_GET['date'] ?? '');
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
            Response::error('Choose a date.', 422);
        }
        Response::ok(booking_availability($pdo, $date));
    }
    if ($path === '/bookings' && $method === 'GET') {
        Auth::requireRead($pdo, 'submissions');
        Response::ok(['bookings' => booking_list($pdo)]);
    }
    if ($path === '/bookings' && $method === 'POST') {
        Auth::checkCsrf();
        Response::ok(['booking' => booking_create($pdo, request_json())], 201);
    }
    if (preg_match('#^/bookings/(\d+)$#', $path, $m) && ($method === 'PATCH' || $method === 'PUT')) {
        Auth::checkCsrf();
        Auth::requirePerm($pdo, 'submissions');
        $body = request_json();
        Response::ok(['booking' => booking_set_status($pdo, (int) $m[1], (string) ($body['status'] ?? ''))]);
    }
    return false;
}

function booking_settings(PDO $pdo): array
{
    return booking_shape_settings(booking_settings_row($pdo));
}

function booking_settings_row(PDO $pdo): array
{
    $row = $pdo->query('SELECT * FROM booking_settings WHERE id = 1')->fetch();
    if ($row) {
        return $row;
    }
    $pdo->prepare('INSERT INTO booking_settings (id, timezone, slot_minutes, day_start, day_end, working_days, service_slugs, blocked_dates) VALUES (1, ?, 30, ?, ?, ?, ?, ?)')
        ->execute(['Africa/Accra', '09:00:00', '17:00:00', '[1,2,3,4,5,6]', '[]', '[]']);
    $row = $pdo->query('SELECT * FROM booking_settings WHERE id = 1')->fetch();
    return $row ?: [];
}

function booking_shape_settings(array $row): array
{
    $days = decode_json($row['working_days'] ?? '[]');
    $slugs = decode_json($row['service_slugs'] ?? '[]');
    $blocked = decode_json($row['blocked_dates'] ?? '[]');
    return [
        'timezone' => 'Africa/Accra',
        'slotMinutes' => (int) ($row['slot_minutes'] ?? 30),
        'dayStart' => substr((string) ($row['day_start'] ?? '09:00:00'), 0, 5),
        'dayEnd' => substr((string) ($row['day_end'] ?? '17:00:00'), 0, 5),
        'workingDays' => array_values(array_map('intval', is_array($days) ? $days : [1, 2, 3, 4, 5, 6])),
        'serviceSlugs' => array_values(array_map('strval', is_array($slugs) ? $slugs : [])),
        'blockedDates' => array_values(array_map('strval', is_array($blocked) ? $blocked : [])),
    ];
}

function booking_save_settings(PDO $pdo, array $body): array
{
    $slot = (int) ($body['slotMinutes'] ?? 30);
    if (!in_array($slot, [15, 30, 45, 60, 90, 120], true)) {
        Response::error('Slot length must be 15, 30, 45, 60, 90 or 120 minutes.', 422);
    }
    $start = (string) ($body['dayStart'] ?? '');
    $end = (string) ($body['dayEnd'] ?? '');
    if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $start) || !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $end)) {
        Response::error('Use hours as HH:MM.', 422);
    }
    if (booking_minutes($start) >= booking_minutes($end)) {
        Response::error('Closing time must be after opening time.', 422);
    }
    $days = $body['workingDays'] ?? [];
    if (!is_array($days)) {
        Response::error('Working days are required.', 422);
    }
    $days = array_values(array_unique(array_filter(array_map('intval', $days), static fn ($n) => $n >= 0 && $n <= 6)));
    sort($days);
    if (!$days) {
        Response::error('Keep at least one working day.', 422);
    }
    $blocked = is_array($body['blockedDates'] ?? null) ? $body['blockedDates'] : [];
    $blocked = array_values(array_unique(array_filter(array_map('strval', $blocked), static fn ($d) => (bool) preg_match('/^\d{4}-\d{2}-\d{2}$/', $d))));
    sort($blocked);
    if (count($blocked) > 366) {
        Response::error('Too many blocked dates.', 422);
    }
    $slugs = is_array($body['serviceSlugs'] ?? null) ? $body['serviceSlugs'] : [];
    $slugs = array_values(array_unique(array_filter(array_map(static fn ($s) => trim((string) $s), $slugs), static fn ($s) => $s !== '')));
    if (count($slugs) > 40) {
        Response::error('Too many services.', 422);
    }
    booking_settings_row($pdo);
    $pdo->prepare('UPDATE booking_settings SET timezone = ?, slot_minutes = ?, day_start = ?, day_end = ?, working_days = ?, service_slugs = ?, blocked_dates = ?, updated_at = UTC_TIMESTAMP() WHERE id = 1')
        ->execute(['Africa/Accra', $slot, $start . ':00', $end . ':00', json_encode($days), json_encode($slugs), json_encode(array_values($blocked))]);
    return booking_settings($pdo);
}

function booking_availability(PDO $pdo, string $date): array
{
    $settings = booking_settings($pdo);
    $today = accra_now()->format('Y-m-d');
    $nowTime = accra_now()->format('H:i');
    $taken = array_flip(booking_taken($pdo, $date));
    $closed = $date < $today || booking_day_closed($date, $settings);
    $slots = [];
    foreach (booking_slots($settings) as $time) {
        $reason = '';
        if ($date < $today) {
            $reason = 'That date has passed.';
        } elseif (in_array($date, $settings['blockedDates'], true)) {
            $reason = 'That date is blocked.';
        } elseif (!in_array(booking_weekday($date), $settings['workingDays'], true)) {
            $reason = 'That day is closed.';
        } elseif ($date === $today && $time <= $nowTime) {
            $reason = 'That time has passed.';
        } elseif (isset($taken[$time])) {
            $reason = 'That time is already booked.';
        }
        $slots[] = ['time' => $time, 'available' => $reason === '', 'reason' => $reason];
    }
    return ['settings' => $settings, 'date' => $date, 'closed' => $closed, 'slots' => $slots];
}

function booking_create(PDO $pdo, array $body): array
{
    booking_rate_limit();
    $settings = booking_settings($pdo);
    $services = booking_services($pdo);
    $date = (string) ($body['date'] ?? '');
    $checked = booking_validate($body, $settings, $services, booking_taken($pdo, $date));
    $value = $checked;
    $pdo->beginTransaction();
    try {
        $lock = $pdo->prepare("SELECT id FROM bookings WHERE slot_date = ? AND slot_time = ? AND status <> 'cancelled' FOR UPDATE");
        $lock->execute([$value['date'], $value['time']]);
        if ($lock->fetch()) {
            $pdo->rollBack();
            Response::error('That time is already booked.', 409);
        }
        $pdo->prepare('INSERT INTO bookings (service_slug, service_title, slot_date, slot_time, duration_minutes, name, email, phone, message, status, is_demo, created_at, active_slot) VALUES (?,?,?,?,?,?,?,?,?,"pending",0,UTC_TIMESTAMP(),?)')
            ->execute([
                $value['serviceSlug'],
                $value['serviceTitle'],
                $value['date'],
                $value['time'],
                $value['duration'],
                $value['name'],
                $value['email'],
                $value['phone'],
                $value['message'],
                $value['date'] . ' ' . $value['time'],
            ]);
        $id = (int) $pdo->lastInsertId();
        $pdo->commit();
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        if ($e->getCode() === '23000') {
            Response::error('That time is already booked.', 409);
        }
        throw $e;
    }
    return booking_find($pdo, $id);
}

function booking_set_status(PDO $pdo, int $id, string $status): array
{
    if (!in_array($status, ['pending', 'confirmed', 'cancelled', 'completed'], true)) {
        Response::error('Unknown status.', 422);
    }
    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare('SELECT * FROM bookings WHERE id = ? FOR UPDATE');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) {
            $pdo->rollBack();
            Response::error('Booking not found.', 404);
        }
        if ($status !== 'cancelled') {
            $clash = $pdo->prepare("SELECT id FROM bookings WHERE slot_date = ? AND slot_time = ? AND status <> 'cancelled' AND id <> ? FOR UPDATE");
            $clash->execute([$row['slot_date'], substr((string) $row['slot_time'], 0, 5), $id]);
            if ($clash->fetch()) {
                $pdo->rollBack();
                Response::error('That time is already booked.', 409);
            }
        }
        $slotDate = $row['slot_date'] instanceof DateTimeInterface ? $row['slot_date']->format('Y-m-d') : substr((string) $row['slot_date'], 0, 10);
        $slotKey = $status === 'cancelled' ? null : ($slotDate . ' ' . substr((string) $row['slot_time'], 0, 5));
        $pdo->prepare('UPDATE bookings SET status = ?, active_slot = ? WHERE id = ?')->execute([$status, $slotKey, $id]);
        $pdo->commit();
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        if ($e->getCode() === '23000') {
            Response::error('That time is already booked.', 409);
        }
        throw $e;
    }
    return booking_find($pdo, $id);
}

function booking_list(PDO $pdo): array
{
    $rows = $pdo->query('SELECT * FROM bookings ORDER BY created_at DESC, id DESC LIMIT 500')->fetchAll();
    return array_map('booking_shape', $rows);
}

function booking_find(PDO $pdo, int $id): array
{
    $stmt = $pdo->prepare('SELECT * FROM bookings WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) {
        Response::error('Booking not found.', 404);
    }
    return booking_shape($row);
}

function booking_shape(array $row): array
{
    $date = $row['slot_date'];
    if ($date instanceof DateTimeInterface) {
        $date = $date->format('Y-m-d');
    }
    return [
        'id' => (int) $row['id'],
        'serviceSlug' => $row['service_slug'],
        'serviceTitle' => $row['service_title'],
        'date' => (string) $date,
        'time' => substr((string) $row['slot_time'], 0, 5),
        'duration' => (int) $row['duration_minutes'],
        'name' => $row['name'],
        'email' => $row['email'],
        'phone' => $row['phone'],
        'message' => (string) ($row['message'] ?? ''),
        'status' => $row['status'],
        'createdAt' => iso_from_sql($row['created_at']),
        'demo' => flag($row['is_demo'] ?? 0),
    ];
}

function booking_services(PDO $pdo): array
{
    $doc = ContentStore::load($pdo, 'published');
    $list = $doc['services'] ?? [];
    return is_array($list) ? $list : [];
}

function booking_validate(array $input, array $settings, array $services, array $taken): array
{
    $slug = trim((string) ($input['service'] ?? $input['serviceSlug'] ?? ''));
    $service = null;
    foreach ($services as $item) {
        if (($item['slug'] ?? '') === $slug) {
            $service = $item;
            break;
        }
    }
    if (!$service) {
        Response::error('Choose a service.', 422);
    }
    if ($settings['serviceSlugs'] && !in_array($slug, $settings['serviceSlugs'], true)) {
        Response::error('That service is not open for booking.', 422);
    }
    $date = (string) ($input['date'] ?? '');
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
        Response::error('Choose a date.', 422);
    }
    $today = accra_now()->format('Y-m-d');
    if ($date < $today) {
        Response::error('That date has passed.', 422);
    }
    if (in_array($date, $settings['blockedDates'], true)) {
        Response::error('That date is blocked.', 422);
    }
    if (!in_array(booking_weekday($date), $settings['workingDays'], true)) {
        Response::error('That day is closed.', 422);
    }
    $time = (string) ($input['time'] ?? '');
    if (!in_array($time, booking_slots($settings), true)) {
        Response::error('Choose an available time.', 422);
    }
    if ($date === $today && $time <= accra_now()->format('H:i')) {
        Response::error('That time has passed.', 422);
    }
    if (in_array($time, $taken, true)) {
        Response::error('That time is already booked.', 409);
    }
    $name = field_string($input, 'name', 120, true);
    $email = field_string($input, 'email', 190, true);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        Response::error('Enter a valid email.', 422);
    }
    $phone = field_string($input, 'phone', 40, true);
    $message = field_string($input + ['message' => ''], 'message', 300);
    return [
        'serviceSlug' => $slug,
        'serviceTitle' => (string) ($service['title'] ?? $slug),
        'date' => $date,
        'time' => $time,
        'duration' => (int) $settings['slotMinutes'],
        'name' => $name,
        'email' => $email,
        'phone' => $phone,
        'message' => $message,
    ];
}

function booking_taken(PDO $pdo, string $date): array
{
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
        return [];
    }
    $stmt = $pdo->prepare("SELECT slot_time FROM bookings WHERE slot_date = ? AND status <> 'cancelled'");
    $stmt->execute([$date]);
    return array_map(static fn ($t) => substr((string) $t, 0, 5), $stmt->fetchAll(PDO::FETCH_COLUMN));
}

function booking_slots(array $settings): array
{
    $start = booking_minutes($settings['dayStart']);
    $end = booking_minutes($settings['dayEnd']);
    $step = (int) $settings['slotMinutes'];
    if ($step < 15) {
        return [];
    }
    $out = [];
    for ($t = $start; $t + $step <= $end; $t += $step) {
        $out[] = sprintf('%02d:%02d', intdiv($t, 60), $t % 60);
    }
    return $out;
}

function booking_minutes(string $hhmm): int
{
    [$h, $m] = array_map('intval', explode(':', $hhmm));
    return $h * 60 + $m;
}

function booking_weekday(string $iso): int
{
    $dt = new DateTimeImmutable($iso . ' 12:00:00', new DateTimeZone('Africa/Accra'));
    return (int) $dt->format('w');
}

function booking_day_closed(string $iso, array $settings): bool
{
    if (in_array($iso, $settings['blockedDates'], true)) {
        return true;
    }
    return !in_array(booking_weekday($iso), $settings['workingDays'], true);
}

function accra_now(): DateTimeImmutable
{
    return new DateTimeImmutable('now', new DateTimeZone('Africa/Accra'));
}

function booking_rate_limit(): void
{
    $attempts = $_SESSION['booking_posts'] ?? [];
    $now = time();
    $attempts = array_values(array_filter(is_array($attempts) ? $attempts : [], static fn ($t) => is_int($t) && $t > $now - 3600));
    if (count($attempts) >= 20) {
        Response::error('Too many booking requests from this session. Try again later.', 429);
    }
    $attempts[] = $now;
    $_SESSION['booking_posts'] = $attempts;
}
