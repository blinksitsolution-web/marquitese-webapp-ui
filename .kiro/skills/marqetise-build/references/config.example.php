<?php
/**
 * Copy this file to api/config.php on the server and fill in the database
 * user your host created. config.php is gitignored and must never be committed.
 *
 * InterServer / cPanel: hostname is usually "localhost".
 */
return [
    'db' => [
        'host' => 'localhost',
        'name' => 'cpaneluser_marqetise',
        'user' => 'cpaneluser_marqetise',
        'pass' => 'CHANGE_ME',
        'charset' => 'utf8mb4',
    ],
    'session_name' => 'marqetise_session',
    // Public URL prefix where uploaded images are served.
    // If the site lives in a subfolder, set this to '/subfolder/api/uploads'.
    'upload_url' => '/api/uploads',
    'max_upload_bytes' => 5000000,
    // Set true only on a private dev machine. Never enable on the live site.
    'debug' => false,
];
