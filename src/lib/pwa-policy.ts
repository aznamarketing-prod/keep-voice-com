export function refusesOfflineWorker(host: string, production: boolean, framed: boolean, disabled: boolean): boolean {
 host = host.toLowerCase();
 return !production || framed || disabled || /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+\.(?:lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host)
 || /^project--.+-dev\.(?:lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host)
 || /(^|\.)(?:lovableproject\.com|lovableproject-dev\.com|beta\.lovable\.dev)$/.test(host);
}
