export enum UdpType {
  udp4 = 'udp4',
  udp6 = 'udp6',
}


export enum ProxyEvent {
  initialized = 'initialized',
  listening = 'listening',
  bound = 'bound',
  message = 'message',
  error = 'error',
  close = 'close',
  proxyMessage = 'proxyMessage',
  proxyError = 'proxyError',
  proxyClose = 'proxyClose',
  clientMessage = 'clientMessage',
  clientError = 'clientError',
  clientClose = 'clientClose',
  clientCreated = 'clientCreated',
  debug = 'debug'
}
