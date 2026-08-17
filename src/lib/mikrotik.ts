/**
 * MikroTik API Utility (RouterOS 7+ REST API)
 */

interface RouterConfig {
  host: string;
  port?: number;
  username: string;
  password?: string;
}

export class MikroTikAPI {
  private baseUrl: string;
  private auth: string;

  constructor(config: RouterConfig) {
    const port = config.port || 443;
    // Note: In a real production environment, you should use HTTPS.
    // MikroTik REST API defaults to port 443 (https) or 80 (http).
    this.baseUrl = `https://${config.host}:${port}/rest`;
    this.auth = Buffer.from(`${config.username}:${config.password || ""}`).toString("base64");
  }

  private async request(path: string, method: string = "GET", body?: any) {
    const url = `${this.baseUrl}${path}`;

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Authorization": `Basic ${this.auth}`,
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`MikroTik API Error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("MikroTik Request Failed:", error);
      throw error;
    }
  }

  // PPPoE Secret Management
  async addPPPoESecret(name: string, password: string, profile: string = "default", remoteAddress?: string) {
    return this.request("/ppp/secret", "PUT", {
      name,
      password,
      profile,
      "remote-address": remoteAddress,
      service: "pppoe",
    });
  }

  async disablePPPoESecret(name: string) {
    // First, find the .id
    const secrets = await this.request(`/ppp/secret?name=${name}`);
    if (secrets && secrets.length > 0) {
      const id = secrets[0][".id"];
      return this.request(`/ppp/secret/${id}`, "PATCH", { disabled: "yes" });
    }
    throw new Error(`PPPoE Secret ${name} not found`);
  }

  async enablePPPoESecret(name: string) {
    const secrets = await this.request(`/ppp/secret?name=${name}`);
    if (secrets && secrets.length > 0) {
      const id = secrets[0][".id"];
      return this.request(`/ppp/secret/${id}`, "PATCH", { disabled: "no" });
    }
    throw new Error(`PPPoE Secret ${name} not found`);
  }

  // Hotspot User Management
  async addHotspotUser(name: string, password: string, profile: string = "default") {
    return this.request("/ip/hotspot/user", "PUT", {
      name,
      password,
      profile,
      server: "all",
    });
  }

  async disableHotspotUser(name: string) {
    const users = await this.request(`/ip/hotspot/user?name=${name}`);
    if (users && users.length > 0) {
      const id = users[0][".id"];
      return this.request(`/ip/hotspot/user/${id}`, "PATCH", { disabled: "yes" });
    }
    throw new Error(`Hotspot User ${name} not found`);
  }

  async enableHotspotUser(name: string) {
    const users = await this.request(`/ip/hotspot/user?name=${name}`);
    if (users && users.length > 0) {
      const id = users[0][".id"];
      return this.request(`/ip/hotspot/user/${id}`, "PATCH", { disabled: "no" });
    }
    throw new Error(`Hotspot User ${name} not found`);
  }

  // System Info
  async getSystemResource() {
    return this.request("/system/resource");
  }

  async getActivePPPoESessions() {
    return this.request("/ppp/active");
  }

  async getActiveHotspotSessions() {
    return this.request("/ip/hotspot/active");
  }

  async getRouterHealth() {
    return this.request("/system/health");
  }

  async getInterfaceStats() {
    return this.request("/interface/monitor-traffic?interface=ether1&once");
  }

  // Bandwidth Control (FUP Throttling)
  async updatePPPoEProfile(name: string, profile: string) {
    const secrets = await this.request(`/ppp/secret?name=${name}`);
    if (secrets && secrets.length > 0) {
      const id = secrets[0][".id"];
      return this.request(`/ppp/secret/${id}`, "PATCH", { profile });
    }
  }

  async updateHotspotProfile(name: string, profile: string) {
    const users = await this.request(`/ip/hotspot/user?name=${name}`);
    if (users && users.length > 0) {
      const id = users[0][".id"];
      return this.request(`/ip/hotspot/user/${id}`, "PATCH", { profile });
    }
  }

  // Speed Burst Technology
  async setSpeedBurst(name: string, burstLimit: string, burstThreshold: string, burstTime: string) {
    // This typically applies to a Queue or a PPP profile
    // For REST API, we find the queue associated with the name
    const queues = await this.request(`/queue/simple?name=${name}`);
    if (queues && queues.length > 0) {
      const id = queues[0][".id"];
      return this.request(`/queue/simple/${id}`, "PATCH", {
        "burst-limit": burstLimit,
        "burst-threshold": burstThreshold,
        "burst-time": burstTime,
      });
    }
  }
}

