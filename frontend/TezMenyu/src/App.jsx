import { Toaster } from "react-hot-toast";
import Router from "./components/route/Router";

function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Router />
    </>
  );
}

export default App;
