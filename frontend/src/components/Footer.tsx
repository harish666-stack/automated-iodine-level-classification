import React from 'react';
import { Link } from 'react-router-dom';
import { FlaskConical, Github, Mail, GraduationCap, Heart, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          {/* Brand & Project Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center">
                <FlaskConical className="w-5 h-5 text-white" />
              </div>
              <span className="font-outfit font-bold text-xl text-white">IodineAI Platform</span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Automated Iodine Level Classification Using Colourimetric Image Analysis and Machine Learning. Designed for accurate, objective spot-test interpretation in public health compliance.
            </p>
            <div className="flex items-center space-x-4 pt-2">
              <a
                href="https://github.com/harish666-stack/automated-iodine-level-classification"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                title="GitHub Repository"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="mailto:harish@example.com"
                className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                title="Contact Email"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <h4 className="font-outfit font-semibold text-white mb-4 text-sm uppercase tracking-wider">Navigation</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-sky-400 transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-sky-400 transition-colors">Colourimetric Science</Link></li>
              <li><Link to="/predict" className="hover:text-sky-400 transition-colors">Run Sample Analysis</Link></li>
              <li><Link to="/dashboard" className="hover:text-sky-400 transition-colors">Analytics Dashboard</Link></li>
              <li><Link to="/model-info" className="hover:text-sky-400 transition-colors">XGBoost ML Pipeline</Link></li>
              <li><Link to="/contact" className="hover:text-sky-400 transition-colors">Developer Contact</Link></li>
            </ul>
          </div>

          {/* Academic & University Details */}
          <div>
            <h4 className="font-outfit font-semibold text-white mb-4 text-sm uppercase tracking-wider">Academic Affiliation</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start space-x-2">
                <GraduationCap className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-slate-200 font-medium">Harish</span>
                  <span className="block text-xs text-slate-400">MCA Capstone Project</span>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-normal">
                Dr. M.G.R. Educational and Research Institute, Chennai, Tamil Nadu, India.
              </p>
              <div className="pt-2">
                <span className="inline-flex items-center space-x-1.5 text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>WHO Benchmark Model (94.67%)</span>
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 space-y-4 md:space-y-0">
          <p>© {new Date().getFullYear()} IodineAI. All rights reserved. Built with React 19 & Django REST Framework.</p>
          <p className="flex items-center space-x-1">
            <span>Designed for AI Healthcare Portfolios with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </p>
        </div>

      </div>
    </footer>
  );
};
