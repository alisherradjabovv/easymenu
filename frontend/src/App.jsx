import { Toaster } from "react-hot-toast";
import Router from "./components/route/Router";
import BottomNavbar from "./components/BottomNavbar/BottomNavbar";

function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Router />
      <BottomNavbar />
    </>
  );
}

export default App;

