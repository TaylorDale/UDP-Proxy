import * as React from 'react';
import { UdpType, UdpProxy, ProxyEvent } from 'proxy';
import type { ProxyOptions } from '../../src/proxy.type';
import { SafeAreaView, ScrollView, StyleSheet, Text } from 'react-native';
import { useState } from 'react';

import { NetworkInfo } from 'react-native-network-info';

export default function App() {
  const [debugMessages, setDebugMessages] = useState<string[]>([]);
  const [address, setAddress] = useState<string>('');
  const [port, setPort] = useState<number>(0);

  const addMessage = (message: string) => {
    setDebugMessages((messages) => [...messages, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  const setProxyAddress = (address: string) => {
    setAddress(address);
  };

  const setProxyPort = (port: number) => {
    setPort(port);
  };


  React.useEffect(() => {
    const options: ProxyOptions = {
      remote: {
        host: '1.1.1.1',
        port: 53,
      },
      udp: {
        type: UdpType.udp4,
        debug: true,
        reusePort: true,
      },
      port: 5353,
    };

    setProxyPort(options.port);

    async function getAddress() {
      const address = await NetworkInfo.getIPAddress();

      if (address) {
        setProxyAddress(address);
      } else {
        setProxyAddress('No IP address found');
      }
    }

    const proxy = UdpProxy.createServer(options);

    getAddress();

    proxy.on(ProxyEvent.debug, (msg) => {
      addMessage(msg);
    });


  }, []);

  return (
    <SafeAreaView style={styles.container}>
        <ScrollView>
          <Text style={styles.label}>Listening on {address}:{port} </Text>
          {debugMessages.map((msg, index) => (
            <Text key={index} style={styles.debugger}>
              {msg}
            </Text>
          ))}
        </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
    paddingLeft: 5,
    paddingRight: 5,
  },
  scrollView: {
    backgroundColor: 'pink',
    marginHorizontal: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
  },
  debugger: {
    padding: 2,
    fontSize: 10,
  },
});
