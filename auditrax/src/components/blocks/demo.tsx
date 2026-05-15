import NavHeader from "@/components/blocks/nav-header";

function HomeDemo() {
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

export { HomeDemo };
