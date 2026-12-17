const PRODUCTS = [
  {
    label: "Residential (per GB)",
    value: "residential",
  },
  {
    label: "Unlimited residential (per speed)",
    value: "unlimited",
  },
  {
    label: "ISP (static residential)",
    value: "isp",
  },
  {
    label: "Datacenter (dedicated IPv4)",
    value: "datacenter",
  },
  {
    label: "Rotating datacenter",
    value: "rotating_datacenter",
  },
  {
    label: "IPv6",
    value: "ipv6",
  },
];

const FORMATS = [
  {
    label: "host:port:user:pass",
    value: "host_port_user_pass",
  },
  {
    label: "user:pass@host:port",
    value: "user_pass_at_host_port",
  },
  {
    label: "scheme://user:pass@host:port",
    value: "url",
  },
  {
    label: "host:port (allowed-IP authentication)",
    value: "host_port",
  },
];

const SERVICE_STATUSES = [
  "pending",
  "provisioning",
  "preparing",
  "active",
  "suspended",
  "expired",
  "cancelled",
  "failed",
];

export default {
  PRODUCTS,
  FORMATS,
  SERVICE_STATUSES,
};
