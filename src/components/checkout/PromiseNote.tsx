import { PolicyLink } from '@/components/policy/PolicyProvider';
import { DISPATCH_FROM, POLICY } from '@/config/site';

/** "Made for you. Backed by us." block used beside the checkout total. */
export function PromiseNote({ className }: { className?: string }) {
  return (
    <div className={className}>
      <p className="ck-promise-title">
        Made for you. <em>Backed by us.</em>
      </p>
      <p className="ck-promise-body">
        If your board arrives damaged or we get your personalization wrong, we’ll make it right — at no extra cost.
      </p>
      <p className="ck-promise-fine">
        Dispatched within {POLICY.dispatch} of {DISPATCH_FROM}. Usually with you in {POLICY.delivery}, depending on location.
      </p>
      <PolicyLink className="link-btn link-clay ck-small-link">Shipping &amp; returns →</PolicyLink>
    </div>
  );
}
