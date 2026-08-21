import AuthCardStack from "@/components/common/AuthCardStack";

export default function AdminLoginPage() {
  return (
    <AuthCardStack
      badgeText="MAYBEL HUES ADMIN"
      title="Admin Portal"
      description="Authorized access only. Sign in to manage artworks, commissions, and store operations."
      buttonLabel="Login to Admin Portal"
      isAdmin
    />
  );
}
