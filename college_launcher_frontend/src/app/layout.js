import { Inter } from "next/font/google";
import "./globals.css";
import { ReactQueryProvider } from "@/provider/ReactQueryProvider";
import { AuthProvider } from "@/provider/AuthContext";
import { SocketProvider } from "@/provider/SocketProvider";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "College Launcher - Admin Dashboard",
  description: "Education portal admin dashboard for managing users, roles, and system health",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} antialiased`}
      >
        <ReactQueryProvider>
          <AuthProvider>
            <SocketProvider>
              {children}
            </SocketProvider>
          </AuthProvider>
        </ReactQueryProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { background: "#1f2937", color: "#fff", borderRadius: "12px", fontSize: "14px" },
            success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
            error:   { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
          }}
        />
      </body>
    </html>
  );
}
