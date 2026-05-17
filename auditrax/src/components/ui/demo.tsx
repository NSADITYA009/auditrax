import LoaderOne from "@/components/ui/loader-one";
import NavHeader from "@/components/ui/nav-header";

export function LoaderDemo() {
  return <LoaderOne />;
}

export function HomeDemo() {
  return (
    <header className="flex h-screen items-center justify-center p-10">
      <NavHeader
        items={[
          { label: "Home", href: "/" },
          { label: "Pricing", href: "/subscription" },
          { label: "About", href: "/contact" },
          { label: "Services", href: "/app/dashboard" },
          { label: "Contact", href: "/contact" },
        ]}
        activeLabel="Home"
      />
    </header>
  );
}
