import React from 'react';
import { MotionConfig } from 'motion/react';
import { CartProvider } from './context/CartContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/sections/HeroSection';
import { MenuSection } from './components/sections/MenuSection';
import { PizzaBuilderSection } from './components/sections/PizzaBuilderSection';
import { CombosSection } from './components/sections/CombosSection';
import { AboutSection } from './components/sections/AboutSection';
import { LocationSection } from './components/sections/LocationSection';
import { ProductCustomizationModal } from './components/order/ProductCustomizationModal';
import { ComboCustomizationModal } from './components/order/ComboCustomizationModal';
import { CartCheckoutDrawer } from './components/order/CartCheckoutDrawer';
import { FloatingCartBar } from './components/order/FloatingCartBar';

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <div className="min-h-screen bg-[#12100E] text-[#F5EFE6]">
          <Header />
          <main>
            <HeroSection />
            <MenuSection />
            <PizzaBuilderSection />
            <CombosSection />
            <AboutSection />
            <LocationSection />
          </main>
          <Footer />
          <FloatingCartBar />
          <ProductCustomizationModal />
          <ComboCustomizationModal />
          <CartCheckoutDrawer />
        </div>
      </CartProvider>
    </MotionConfig>
  );
};

export default App;
