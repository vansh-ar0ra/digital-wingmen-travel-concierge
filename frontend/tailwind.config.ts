import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ============================================
      // V-OS COLOR SYSTEM
      // ============================================
      colors: {
        // Canvas Layers (Background Hierarchy)
        canvas: {
          base: "#0F0F10",      // Deepest void, page background
          surface: "#151516",   // Elevated cards, panels
          highlight: "#222326", // Hover states, active inputs
        },
        
        // Text Hierarchy
        text: {
          primary: "#F4F5F8",   // Mercury White - main body
          secondary: "#8A8F98", // Cool gray - muted labels
          tertiary: "#575C66", // Placeholders, disabled
        },
        
        // Semantic States
        status: {
          error: "#D25E65",    // Hard conflicts, destructive
          success: "#46A758",  // Confirmations, bookings
          warning: "#B8860B",  // Soft conflicts, attention
          info: "#5E6AD2",     // Tooltips, help (brand indigo)
        },
        
        // Brand Colors
        brand: {
          indigo: "#5E6AD2",   // Primary brand color
          rose: "#A84376",     // Secondary gradient end
        },
      },
      
      // ============================================
      // TYPOGRAPHY
      // ============================================
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      
      fontSize: {
        // V-OS Type Scale
        "xs": ["11px", { lineHeight: "1.5" }],
        "sm": ["13px", { lineHeight: "1.5" }],
        "base": ["15px", { lineHeight: "1.625" }],
        "lg": ["18px", { lineHeight: "1.1" }],
        "xl": ["24px", { lineHeight: "1.1" }],
        "2xl": ["32px", { lineHeight: "1.1" }],
        "3xl": ["40px", { lineHeight: "1.1" }],
      },
      
      letterSpacing: {
        tighter: "-0.02em",  // Headings
        wide: "0.05em",      // All-caps labels
      },
      
      // ============================================
      // SPACING & LAYOUT
      // ============================================
      borderRadius: {
        "sm": "4px",
        "md": "8px",
        "lg": "12px",    // Cards, inputs
        "xl": "16px",    // Modals, overlays
        "2xl": "20px",
        "full": "9999px", // Pills, avatars, timeline bars
      },
      
      maxWidth: {
        "command": "56rem",   // max-w-4xl - Command Center
        "modal": "64rem",     // max-w-5xl - Sanity Check
        "checkout": "42rem",  // max-w-2xl - Checkout
      },
      
      // ============================================
      // SHADOWS & ELEVATION
      // ============================================
      boxShadow: {
        "sm": "0 1px 2px rgba(0, 0, 0, 0.3)",
        "md": "0 4px 12px rgba(0, 0, 0, 0.4)",
        "lg": "0 8px 24px rgba(0, 0, 0, 0.5)",
        "glow": "0 0 30px rgba(94, 106, 210, 0.4)",
        "glow-intense": "0 0 40px rgba(94, 106, 210, 0.6)",
      },
      
      // ============================================
      // Z-INDEX SCALE
      // ============================================
      zIndex: {
        "base": "0",
        "dropdown": "10",
        "sticky": "20",
        "modal": "30",
        "toast": "40",
        "cursor": "50",
      },
      
      // ============================================
      // TRANSITIONS
      // ============================================
      transitionDuration: {
        "micro": "150ms",
        "reduced": "200ms",
      },
      
      transitionTimingFunction: {
        "smooth": "cubic-bezier(0.4, 0, 0.2, 1)",
      },
      
      // ============================================
      // ANIMATIONS
      // ============================================
      keyframes: {
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 20px rgba(94, 106, 210, 0.3)" },
          "50%": { boxShadow: "0 0 40px rgba(94, 106, 210, 0.6)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-up": {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "warp-speed": {
          "0%": { transform: "scale(1) translateZ(0)" },
          "50%": { transform: "scale(0.95) translateZ(0)" },
          "100%": { transform: "scale(0.5) translateZ(200px)", opacity: "0" },
        },
        "gradient-sweep": {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
      },
      
      animation: {
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "fade-in": "fade-in 200ms ease-out",
        "slide-up": "slide-up 300ms ease-out",
        "warp-speed": "warp-speed 600ms ease-in forwards",
        "gradient-sweep": "gradient-sweep 3s ease infinite",
        "spin-slow": "spin 4s linear infinite",
      },
      
      // ============================================
      // BACKDROP BLUR
      // ============================================
      backdropBlur: {
        "glass": "12px",
        "omnibar": "24px",
      },
      
      // ============================================
      // BACKGROUND IMAGE (Gradients)
      // ============================================
      backgroundImage: {
        "gradient-magic": "linear-gradient(135deg, #5E6AD2 0%, #A84376 100%)",
        "gradient-magic-hover": "linear-gradient(145deg, #6B78E0 0%, #B85084 100%)",
        "gradient-success": "linear-gradient(135deg, #46A758 0%, #5E6AD2 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
