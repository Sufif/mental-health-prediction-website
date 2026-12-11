import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { PredictionSection } from "./components/PredictionSection";
import { HowItWorks } from "./components/HowItWorks";
import { Contact } from "./components/Contact";

export default function App() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <Navbar />
      <main>
        <Hero />
        <About />
        <PredictionSection />
        <HowItWorks />
        <Contact />
      </main>
      <footer className="px-4 pb-10 pt-4 text-center text-sm font-bold text-ink-soft">
        <p>🧠 MindClay · A machine learning project. Predictions are estimates, not medical advice.</p>
      </footer>
    </div>
  );
}
