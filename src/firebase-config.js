import { initializeApp } from "firebase/app";
import { getMessaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyAKbR4YdE9CcLM2YHehbIwcrnFTX7khGR8",
  authDomain: "middos-bc221.firebaseapp.com",
  projectId: "middos-bc221",
  storageBucket: "middos-bc221.firebasestorage.app",
  messagingSenderId: "778090297400",
  appId: "1:778090297400:web:e56ffd1852808775ec4ecd",
  measurementId: "G-8R62FKMJBB",
};

const app = initializeApp(firebaseConfig);
export const messaging = getMessaging(app);
export default app;
