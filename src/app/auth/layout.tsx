import Link from "next/link";
import { Package2 } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="absolute top-4 left-4">
        <Link href="/" className="flex items-center gap-2 text-foreground">
          <Package2 className="h-6 w-6" />
          <span className="text-lg font-semibold">Shop Manager</span>
        </Link>
      </div>
      {children}
    </div>
  );
}
