/**
 * Connection settings for TiDB Cloud, shared by the app and the seed script.
 *
 * TiDB speaks the MySQL protocol over TLS and the MariaDB driver does not
 * understand Prisma's `sslaccept` query parameter, so the URL is parsed here.
 * The connect timeout is raised well above the driver's 1s default - a TLS
 * handshake to a remote serverless gateway routinely takes longer than that,
 * and the pool otherwise fails to initialise with an opaque timeout.
 */
export function mariaDbConfig(databaseUrl = process.env.DATABASE_URL) {
  if (!databaseUrl) throw new Error("DATABASE_URL is not set");

  const url = new URL(databaseUrl);

  // A database on this machine - the `db` service beside the app on the VPS,
  // or localhost in development - is reached without TLS: the traffic never
  // leaves the box. Anything else (TiDB Cloud) keeps TLS. `?ssl=false` or
  // `?ssl=true` on the URL overrides the guess either way.
  const sslParam = url.searchParams.get("ssl");
  const local = ["db", "mysql", "localhost", "127.0.0.1"].includes(url.hostname);
  const useTls = sslParam ? sslParam !== "false" : !local;

  return {
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ""),
    ...(useTls
      ? { ssl: { minVersion: "TLSv1.2" as const } }
      : // MySQL 8's default login sends the password RSA-encrypted when there is
        // no TLS, and the driver has to be allowed to ask for the key.
        { allowPublicKeyRetrieval: true }),
    connectionLimit: Number(url.searchParams.get("connection_limit") ?? 5),
    connectTimeout: 30_000,
    initializationTimeout: 30_000,
    acquireTimeout: 30_000,
    idleTimeout: 60,
    // A connection the far end dropped without a word otherwise hangs a query
    // for minutes (a build sat 4½ minutes on one before ECONNRESET). Keep-alive
    // probes notice it; the socket timeout turns a stalled read into a
    // retryable error after a minute. No query here runs anywhere near that.
    keepAliveDelay: 10_000,
    socketTimeout: 60_000,
  };
}
