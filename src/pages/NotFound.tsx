import { Link } from 'react-router-dom';
import { EmptyState } from '@altterisk/game-hub';
import { NOT_FOUND_META } from '../meta';
import { usePageMeta } from '../usePageMeta';

export default function NotFound() {
  usePageMeta(NOT_FOUND_META);
  return (
    <>
      <h1 className="montd-visually-hidden">Not found</h1>
      <EmptyState title="Page not found" hint="This address does not match any page." action={<Link className="hub-btn" to="/">Home</Link>} />
    </>
  );
}
