// .htaccess généré au build : production à la racine, aperçu dans /apercu/.
export const data = {
  permalink: "/.htaccess",
  eleventyExcludeFromCollections: true,
};

const security = `<IfModule mod_headers.c>
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
Header always set X-Content-Type-Options "nosniff"
Header always set X-Frame-Options "SAMEORIGIN"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
Header always set Cross-Origin-Opener-Policy "same-origin"
Header always set Content-Security-Policy "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests"
Header unset X-Powered-By
</IfModule>`;

const cache = `<IfModule mod_headers.c>
<FilesMatch "\\.(html|xml|txt)$">
Header set Cache-Control "no-cache"
</FilesMatch>
<FilesMatch "\\.(css|js|woff2|avif|webp)$">
Header set Cache-Control "public, max-age=31536000, immutable"
</FilesMatch>
<FilesMatch "\\.(jpe?g|png|svg)$">
Header set Cache-Control "public, max-age=2592000"
</FilesMatch>
</IfModule>`;

const production = `Options -Indexes
DirectoryIndex index.html
ServerSignature Off
ErrorDocument 404 /404.html

# HTTPS et domaine sans www
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteCond %{HTTPS} !=on
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]
RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]
# Fichiers caches (.git, .env, etat de deploiement FTP...)
RewriteRule (^|/)\\.(?!well-known/) - [F,L]
</IfModule>

# Anciennes adresses de la V4
<IfModule mod_alias.c>
RedirectMatch 301 ^/(strategie|valorisation|gestion)/?$ /approche/
RedirectMatch 301 ^/partenaires/?$ /contact/
RedirectMatch 301 ^/perspectives(/.*)?$ /
</IfModule>

<FilesMatch "\\.(bak|old|orig|sql|log|ini|sh|json|md|mjs|yml|yaml|lock|conf)$">
Require all denied
</FilesMatch>

${security}

${cache}
`;

const preview = `Options -Indexes
DirectoryIndex index.html
ErrorDocument 404 /apercu/404.html
<IfModule mod_headers.c>
Header always set X-Robots-Tag "noindex, nofollow"
</IfModule>

${cache}
`;

export function render(data) {
  return data.preview ? preview : production;
}
