import type { UdpType } from './proxy.enum';

export type ProxyOptions = {
  udp: UdpSocketOptions;
  port: number;
  remote: RemoteOptions;
  host?: string | undefined;
};

export type UdpSocketOptions = {
  type: UdpType;
  debug?: boolean;
  reusePort?: boolean;
};

export type RemoteOptions = {
  port: number;
  host: string;
};

export type ProxyClient = {
  id: string;
  host: string;
  port: number;
}

