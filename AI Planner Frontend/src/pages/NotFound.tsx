import { Link } from 'react-router-dom';

export default function NotFound({ message = 'That page does not exist.' }: { message?: string }) {
  return (
    <div className="container-x py-24 text-center">
      <h1 className="text-4xl font-extrabold">Off the map</h1>
      <p className="mt-3 text-ink-soft">{message}</p>
      <Link to="/" className="btn btn-dark mt-6">Back to home</Link>
    </div>
  );
}
