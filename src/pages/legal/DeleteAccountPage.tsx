import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function DeleteAccountPage() {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0 });
    document.title = "Delete Your Account : PetaVerse";
  }, []);

  function handleLogoClick(e: React.MouseEvent) {
    e.preventDefault();
    if (window.history.length > 1) navigate(-1);
    else navigate("/");
  }

  return (
    <main className="min-h-screen bg-white text-gray-800">
      <div className="mx-auto max-w-3xl px-5 py-10 sm:px-6 sm:py-14">
        <a href="/" onClick={handleLogoClick} className="inline-flex items-center gap-2.5">
          <img src="/assets/brand/logo.png" alt="PetaVerse" className="h-9 w-auto" />
          <span className="text-xl font-bold text-gray-900">PetaVerse</span>
        </a>

        <h1 className="mt-8 text-3xl font-bold text-gray-900">Delete Your PetaVerse Account</h1>
        <p className="mt-3 text-[15px] leading-relaxed">
          If you'd like to permanently delete your PetaVerse account and all associated data, follow the steps below.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-gray-900">How to Delete Your Account In-App</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-6 text-[15px] leading-relaxed">
          <li>Open the PetaVerse app.</li>
          <li>Tap your profile picture to go to your profile.</li>
          <li>Scroll down to the <strong>Account Actions</strong> section.</li>
          <li>Tap <strong>Delete Account</strong>.</li>
          <li>Read the warning and tap <strong>Confirm</strong> to proceed.</li>
          <li>Enter your account password to verify it's you.</li>
          <li>Tap <strong>Delete Account</strong> — your account is permanently deleted immediately.</li>
        </ol>

        <h2 className="mt-10 text-xl font-semibold text-gray-900">Can't Access the App?</h2>
        <p className="mt-3 text-[15px] leading-relaxed">
          Email us at{" "}
          <a href="mailto:support@petaverseapp.com" className="text-blue-600 hover:underline">
            support@petaverseapp.com
          </a>{" "}
          with your registered phone number or name and we'll process the deletion manually.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-gray-900">What Gets Deleted Immediately</h2>
        <ul className="mt-3 list-disc space-y-1 pl-6 text-[15px] leading-relaxed">
          <li>Profile (name, phone number, date of birth, profile photo)</li>
          <li>
            Pets you are the sole owner of, including all their photos, health records (vaccinations,
            medications, weight logs, appointments, deworming), activity data, and feeding and grooming schedules
          </li>
          <li>Your membership in any co-owned pets (the pet itself remains under the other owners' accounts)</li>
          <li>Adoption listings</li>
          <li>Community posts, comments, and interactions</li>
          <li>AI chat history (PawBot)</li>
        </ul>

        <h2 className="mt-10 text-xl font-semibold text-gray-900">What May Be Retained</h2>
        <ul className="mt-3 list-disc space-y-1 pl-6 text-[15px] leading-relaxed">
          <li>
            <strong>Co-owned pets</strong> — if a pet has other co-owners, the pet and its health records are
            retained under those owners' accounts. Only your ownership is removed.
          </li>
          <li>
            <strong>Service provider history</strong> — if you operated as a service provider, your appointment
            history is preserved for clients but your account details are detached from it.
          </li>
          <li>
            <strong>Anonymized analytics and crash logs</strong> — retained up to 90 days by Firebase, after
            which they cannot be linked to your identity.
          </li>
        </ul>

        <footer className="mt-14 border-t border-gray-200 pt-6 text-sm text-gray-500">
          <p>
            Questions? Contact us at{" "}
            <a href="mailto:support@petaverseapp.com" className="text-blue-600 hover:underline">
              support@petaverseapp.com
            </a>
            .
          </p>
          <div className="mt-2 space-x-4">
            <a href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</a>
            <a href="/terms" className="text-blue-600 hover:underline">Terms &amp; Conditions</a>
            <a href="/community-guidelines" className="text-blue-600 hover:underline">Community Guidelines</a>
          </div>
        </footer>
      </div>
    </main>
  );
}
