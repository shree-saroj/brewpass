import BottomNav from "./BottomNav";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-black">
      <main>{children}</main>
      <BottomNav />
    </div>
  );
}
