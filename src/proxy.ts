import UdpSocket from 'react-native-udp/lib/types/UdpSocket';
import { type UdpSocketOptions } from './proxy.type';

export class ProxyUdpSocket extends UdpSocket {
  isBound?: boolean;
  host?: string;
  port?: number;
  constructor(options: UdpSocketOptions) {
    super(options);
  }
}
