import dns from 'node:dns';

// Node's resolver can pick up an unreachable DNS server (e.g. 127.0.0.1), which breaks
// the SRV lookup for mongodb+srv:// URIs (querySrv ECONNREFUSED). Use public DNS instead.
dns.setServers(['1.1.1.1', '8.8.8.8']);
