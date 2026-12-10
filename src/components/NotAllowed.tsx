import { Link } from "react-router-dom";

export default function NotAllowed() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-4xl font-semibold mb-4">Not Allowed.</h1>
      <p className="text-lg text-gray-600">
        You do not have permission to view this page.
      </p>
      <Link to="/" className="mt-4 text-blue-500 hover:underline">
        Go back home
      </Link>
    </div>
  );
}
