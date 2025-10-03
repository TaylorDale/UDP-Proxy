import dgram from 'react-native-udp';
import type UdpSocket from 'react-native-udp/lib/types/UdpSocket';
import type { ProxyOptions } from './proxy.type';
import { NetworkInfo } from 'react-native-network-info';
import { ProxyEvent } from './proxy.enum';
import EventEmitter from 'events';
import type { ProxyUdpSocket } from './proxy';

export class UdpProxy extends EventEmitter {
  host: string | null;
  options: ProxyOptions;
  connections: Record<string, UdpSocket> = {};
  private _server!: UdpSocket;

  constructor(options: ProxyOptions) {
    super();
    this.options = options;
    this.host = '';

    if (!options) {
      throw new Error('Invalid options');
    }

    if (!this.isValidIPv4(options.remote.host)) {
      throw new Error('Invalid remote host');
    }

    (async () => {
      this.host = await NetworkInfo.getIPAddress();

      if (!this.host) {
        this.emit(ProxyEvent.debug, 'Unable to get IP address');
      }


      this._server = dgram.createSocket(options.udp);
      this._server.bind(options.port, this.host || '');
      this._server
        .on(ProxyEvent.listening, () => {
          this.emit(ProxyEvent.listening, this.host, options.port);
        })
        .on(ProxyEvent.message, async (msg, sender) => {
          this.emit(ProxyEvent.debug, `Proxy server message received from ${sender.address}:${sender.port}`)
          this.createClient(msg, sender);
          this.emit(ProxyEvent.proxyMessage, msg, sender);
        })
        .on(ProxyEvent.error, (err) => {
          this.emit(ProxyEvent.proxyError, err);
          this._server.close();
        })
        .on(ProxyEvent.close, () => {
          this.emit(ProxyEvent.proxyClose);
        });

      this.emit(ProxyEvent.initialized, this.host, options.port);
      this.emit(ProxyEvent.debug, `Proxy server initialized on ${this.host}:${options.port}`)
    })();
  }

  static createServer = (options: ProxyOptions) => {
    return new UdpProxy(options);
  };

  private createClient(msg: Buffer, sender: any) {
    const clientHash = this.hashIp(sender.address, sender.port);
    let client: ProxyUdpSocket;
    if (this.connections.hasOwnProperty(clientHash)) {
      client = this.connections[clientHash] as UdpSocket;
      client.send(msg, 0, msg.length, this.options.remote.port, this.options.remote.host);
      return;
    } else {
      client = dgram.createSocket(this.options.udp);
      client.host = sender.address;
      client.port = sender.port;
      this.emit(ProxyEvent.debug, `New client created ${client.host}:${client.port}`)
    }

    client.on(ProxyEvent.listening, () => {
      client.send(msg, 0, msg.length, this.options.remote.port, this.options.remote.host);
    });

    client.on(ProxyEvent.message, async (msg, sender) => {
      this.emit(ProxyEvent.debug, `Proxy server message received from ${sender.address}:${sender.port}`)
      if (this.isFromRemote(sender)) {
        this._server.send(msg, 0, msg.length, client.port, client.host);
      }
    });

    client.on(ProxyEvent.error, (err) => {
      client.close();
      delete this.connections[clientHash];
      this.emit(ProxyEvent.clientError, err);
    });

    client.on(ProxyEvent.close, () => {
      delete this.connections[clientHash];
      this.emit(ProxyEvent.clientClose);
    });

    client.bind(sender.port, this.host || '');
    this.emit(ProxyEvent.clientCreated, client);

    this.connections[clientHash] = client;

    return client;
  }

  private hashIp(address: string, port: number) {
    return (address + port).replace(/\./g, '');
  }

  private isValidIPv4(ipAddress: string) {
    const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (ipv4Pattern.test(ipAddress)) {
      const groups = ipAddress.split('.').map(Number);
      return groups.every((group: number) => group >= 0 && group <= 255);
    }
    return false;
  }

  private isFromRemote(sender: any) {
    return sender.address === this.options.remote.host && sender.port === this.options.remote.port;
  }
}

export { UdpType, ProxyEvent } from './proxy.enum';
