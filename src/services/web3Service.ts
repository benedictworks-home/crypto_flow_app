import { BrowserProvider, JsonRpcSigner } from "ethers";

export interface Web3State {
  address: string | null;
  provider: BrowserProvider | null;
  signer: JsonRpcSigner | null;
  isConnected: boolean;
}

export async function connectWallet(): Promise<Web3State> {
  if (typeof window.ethereum === 'undefined') {
    throw new Error('MetaMask or Phantom (EVM) not found. Please install a wallet extension.');
  }

  const provider = new BrowserProvider(window.ethereum);
  const accounts = await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();

  return {
    address: accounts[0],
    provider,
    signer,
    isConnected: true
  };
}

export async function disconnectWallet(): Promise<Web3State> {
  return {
    address: null,
    provider: null,
    signer: null,
    isConnected: false
  };
}
