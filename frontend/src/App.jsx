import { FeedbackProvider } from "./context/FeedbackProvider";
import { ScrollToTop } from "./components/layout/ScrollToTop";
import { AppRoutes } from "./routes/AppRoutes";

export default function App() {
  return (
    <FeedbackProvider>
      <ScrollToTop />
      <AppRoutes />
    </FeedbackProvider>
  );
}
