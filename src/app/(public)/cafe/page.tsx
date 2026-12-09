import { permanentRedirect } from 'next/navigation';

export default function CafePage() {
  permanentRedirect('/cafes');
}
