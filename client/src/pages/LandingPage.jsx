import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { Shield, MapPin, Bell, Users, ChevronRight, Lock, Activity, CheckCircle, Smartphone, Globe } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for class merging
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// -----------------------------------------------------------------------------
// COMPONENTS
// -----------------------------------------------------------------------------

const Button = ({ children, className, variant = 'primary', ...props }) => {
  const baseStyles = "inline-flex items-center justify-center rounded-full px-8 py-3 font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2";
  const variants = {
    primary: "bg-gradient-to-r from-red-500 to-pink-600 text-white hover:shadow-lg hover:shadow-red-500/30 hover:scale-105 active:scale-95",
    secondary: "bg-white/10 text-white backdrop-blur-sm border border-white/20 hover:bg-white/20 hover:scale-105 active:scale-95",
    outline: "border-2 border-white/20 text-white hover:bg-white/10 hover:border-white/40",
    ghost: "text-gray-300 hover:text-white hover:bg-white/5",
  };

  return (
    <motion.button 
      whileTap={{ scale: 0.95 }}
      className={cn(baseStyles, variants[variant], className)} 
      {...props}
    >
      {children}
    </motion.button>
  );
};

const FeatureCard = ({ icon: Icon, title, description, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay }}
    className="group relative p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-colors duration-300"
  >
    <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-purple-500/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    <div className="relative z-10">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center mb-6 shadow-lg shadow-red-500/20 group-hover:scale-110 transition-transform duration-300">
        <Icon className="text-white" size={28} />
      </div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-gray-400 leading-relaxed">{description}</p>
    </div>
  </motion.div>
);

const StepCard = ({ number, title, description, align = 'left' }) => (
  <motion.div 
    initial={{ opacity: 0, x: align === 'left' ? -50 : 50 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.7 }}
    className={cn(
      "flex flex-col md:flex-row items-center gap-8 md:gap-16",
      align === 'right' && "md:flex-row-reverse"
    )}
  >
    <div className="flex-1 w-full">
      <div className="relative aspect-video rounded-3xl overflow-hidden bg-gradient-to-br from-gray-900 to-black border border-white/10 shadow-2xl">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1485217988980-11786ced9454?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80')] bg-cover bg-center opacity-30 mix-blend-overlay" />
        <div className="absolute inset-0 flex items-center justify-center">
           {/* Mock UI Element */}
           <div className="w-3/4 h-3/4 bg-gray-800/80 backdrop-blur-md rounded-xl border border-white/10 p-4 flex flex-col gap-3">
              <div className="h-4 w-1/3 bg-white/10 rounded-full animate-pulse" />
              <div className="h-2 w-full bg-white/5 rounded-full" />
              <div className="h-2 w-2/3 bg-white/5 rounded-full" />
              <div className="mt-auto h-10 w-full bg-red-500/20 rounded-lg flex items-center justify-center border border-red-500/30">
                <div className="h-2 w-12 bg-red-500 rounded-full animate-pulse" />
              </div>
           </div>
        </div>
      </div>
    </div>
    <div className="flex-1 space-y-4">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-red-500/30 text-red-400 font-bold text-xl bg-red-500/10">
        {number}
      </div>
      <h3 className="text-3xl font-bold text-white">{title}</h3>
      <p className="text-gray-400 text-lg leading-relaxed">{description}</p>
    </div>
  </motion.div>
);

// -----------------------------------------------------------------------------
// MAIN PAGE
// -----------------------------------------------------------------------------

const LandingPage = () => {
  const { user } = useAuth();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <div className="min-h-screen bg-[#0A0A14] text-white selection:bg-red-500/30 selection:text-white font-sans overflow-x-hidden">
      {/* Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-pink-500 origin-left z-50"
        style={{ scaleX }}
      />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-[#0A0A14]/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
              <Shield className="text-white" size={18} fill="currentColor" />
            </div>
            <span className="text-xl font-bold tracking-tight">SafeHer</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">How it Works</a>
            <a href="#testimonials" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Stories</a>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
                <Link to="/dashboard">
                    <Button variant="primary" className="px-6 py-2 text-sm">Go to Dashboard</Button>
                </Link>
            ) : (
                <>
                    <Link to="/login">
                        <Button variant="ghost" className="hidden sm:inline-flex px-4">Log in</Button>
                    </Link>
                    <Link to="/register">
                        <Button variant="primary" className="px-6 py-2 text-sm">Get Started</Button>
                    </Link>
                </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] -z-10" />
        <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-red-600/10 rounded-full blur-[100px] -z-10" />

        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
            {/* Text Content */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="flex-1 text-center lg:text-left z-10"
            >
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-red-400 text-sm font-medium mb-8"
              >
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                Live Protection Enabled
              </motion.div>
              
              <h1 className="text-5xl lg:text-7xl font-bold leading-[1.1] mb-6 tracking-tight">
                Safety, Reimagined <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-pink-600">
                  For Every Step.
                </span>
              </h1>
              
              <p className="text-lg text-gray-400 mb-10 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                SafeHer provides real-time SOS alerts, route safety analytics, and a trusted community network. Empowering women with technology that acts faster than you can.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                {user ? (
                    <Link to="/dashboard">
                        <Button variant="primary" className="w-full sm:w-auto text-lg h-14 px-10">
                        Go to Dashboard <ChevronRight className="ml-2" size={20} />
                        </Button>
                    </Link>
                ) : (
                    <Link to="/register">
                        <Button variant="primary" className="w-full sm:w-auto text-lg h-14 px-10">
                        Start for Free <ChevronRight className="ml-2" size={20} />
                        </Button>
                    </Link>
                )}
                <Button variant="secondary" className="w-full sm:w-auto text-lg h-14 px-10">
                  View Demo
                </Button>
              </div>

              <div className="mt-12 flex items-center justify-center lg:justify-start gap-8 text-gray-500">
                <div className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-500" />
                  <span>Free Forever</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-500" />
                  <span>No Hardware Required</span>
                </div>
              </div>
            </motion.div>

            {/* Hero Visual */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex-1 relative w-full max-w-[600px] lg:max-w-none"
            >
              <div className="relative aspect-[4/5] lg:aspect-square rounded-[40px] overflow-hidden border border-white/10 shadow-2xl bg-gradient-to-b from-gray-900 to-black">
                {/* Abstract UI Elements */}
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1573164713988-8665fc963095?ixlib=rb-4.0.3&auto=format&fit=crop&w=1469&q=80')] bg-cover bg-center opacity-40 mix-blend-overlay" />
                
                {/* Floating Elements with Parallax */}
                <motion.div 
                  animate={{ y: [0, -20, 0] }}
                  transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                  className="absolute top-1/4 -right-8 lg:-right-12 bg-[#1A1A24] p-6 rounded-2xl border border-white/10 shadow-2xl z-20 max-w-[240px]"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                      <Bell className="text-red-500" size={20} />
                    </div>
                    <div>
                      <div className="text-white font-bold text-sm">SOS Alert</div>
                      <div className="text-xs text-gray-400">Sent to 3 contacts</div>
                    </div>
                  </div>
                  <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="h-full bg-red-500"
                    />
                  </div>
                </motion.div>

                <motion.div 
                  animate={{ y: [0, 20, 0] }}
                  transition={{ repeat: Infinity, duration: 7, ease: "easeInOut", delay: 1 }}
                  className="absolute bottom-1/4 -left-8 lg:-left-12 bg-[#1A1A24] p-6 rounded-2xl border border-white/10 shadow-2xl z-20"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-white font-bold">Route Secure</span>
                  </div>
                  <div className="mt-2 text-sm text-gray-400">Risk Level: Low</div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Logos Section */}
      <section className="py-10 border-y border-white/5 bg-white/2">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-sm font-medium text-gray-500 mb-8">TRUSTED BY COMMUNITIES WORLDWIDE</p>
          <div className="flex flex-wrap justify-center items-center gap-12 lg:gap-20 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
             {/* Mock Logos - Text for simplicity */}
             {['TechCrunch', 'Wired', 'TheVerge', 'Forbes', 'FastCompany'].map((logo) => (
               <span key={logo} className="text-xl font-bold text-white/40 hover:text-white transition-colors cursor-default">{logo}</span>
             ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-24">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">Everything you need to <br />stay safe anywhere.</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">We've combined advanced geolocation technology with community-driven data to create the ultimate personal safety tool.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard 
              icon={Shield}
              title="One-Tap SOS"
              description="Instantly trigger an emergency alert to your trusted contacts with your live location and battery status."
              delay={0.1}
            />
            <FeatureCard 
              icon={MapPin}
              title="Safe Routes"
              description="AI-powered navigation that suggests the safest paths based on historical incident data and lighting."
              delay={0.2}
            />
            <FeatureCard 
              icon={Users}
              title="Trusted Circle"
              description="Keep your close friends and family in the loop automatically when you travel late at night."
              delay={0.3}
            />
            <FeatureCard 
              icon={Bell}
              title="Smart Notifications"
              description="Receive real-time alerts about safety incidents reported nearby in your current area."
              delay={0.4}
            />
            <FeatureCard 
              icon={Lock}
              title="Privacy First"
              description="Your location data is encrypted and only shared when you explicitly trigger an alert."
              delay={0.5}
            />
            <FeatureCard 
              icon={Activity}
              title="Incident Reporting"
              description="Contribute to the community by anonymously reporting unsafe areas or harassment incidents."
              delay={0.6}
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-32 bg-white/2 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-24">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">Simple, Fast, Effective.</h2>
            <p className="text-gray-400 text-lg">Designed for high-stress situations where every second counts.</p>
          </div>

          <div className="space-y-24">
            <StepCard 
              number="01"
              title="Set Up Your Circle"
              description="Add up to 5 trusted contacts who will receive your emergency alerts. We verify their numbers and emails to ensure deliverability."
              align="left"
            />
            <StepCard 
              number="02"
              title="Tap for Help"
              description="In an emergency, just tap the SOS button. We immediately capture your location, start recording audio, and notify your circle."
              align="right"
            />
            <StepCard 
              number="03"
              title="Live Tracking & Resolution"
              description="Your contacts get a live link to track your movement. Once you're safe, mark the alert as resolved to let everyone know."
              align="left"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-6 relative z-10 text-center">
          <div className="bg-gradient-to-br from-red-600 to-pink-700 rounded-[3rem] p-12 md:p-24 shadow-2xl shadow-red-500/20 relative overflow-hidden">
             {/* Decorative Circles */}
             <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
             <div className="absolute bottom-0 right-0 w-64 h-64 bg-black/20 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl" />
             
             <h2 className="text-4xl md:text-6xl font-bold text-white mb-8 tracking-tight">Ready to feel safer?</h2>
             <p className="text-red-100 text-xl mb-12 max-w-2xl mx-auto">Join thousands of women who trust SafeHer for their daily commute and peace of mind.</p>
             
             <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
               <Link to="/register">
                 <button className="px-10 py-4 bg-white text-red-600 rounded-full font-bold text-lg hover:bg-gray-100 transition-colors shadow-xl">
                   Get Started Now
                 </button>
               </Link>
             </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#05050A] border-t border-white/5 pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-16">
            <div className="col-span-2 lg:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
                  <Shield className="text-white" size={18} fill="currentColor" />
                </div>
                <span className="text-xl font-bold">SafeHer</span>
              </div>
              <p className="text-gray-500 text-sm leading-relaxed max-w-xs">
                Empowering women with technology to navigate the world safely and confidently.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold text-white mb-6">Product</h4>
              <ul className="space-y-4 text-sm text-gray-500">
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Roadmap</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-white mb-6">Company</h4>
              <ul className="space-y-4 text-sm text-gray-500">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-white mb-6">Legal</h4>
              <ul className="space-y-4 text-sm text-gray-500">
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-gray-600 text-sm">© 2024 SafeHer Inc. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Globe size={20} className="text-gray-600 hover:text-white cursor-pointer transition-colors" />
              <div className="text-gray-600 hover:text-white cursor-pointer transition-colors">Twitter</div>
              <div className="text-gray-600 hover:text-white cursor-pointer transition-colors">LinkedIn</div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
