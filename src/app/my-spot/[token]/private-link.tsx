'use client';

import { useState, useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** The page's own address, ready to copy. Empty until hydrated: the server does not know it. */
export function PrivateLink() {
  const url = useSyncExternalStore(
    subscribe,
    () => window.location.href,
    () => '',
  );
  const [feedback, setFeedback] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setFeedback('Copied.');
    } catch {
      // The clipboard needs HTTPS (or localhost) and permission.
      setFeedback('Could not copy. Select the link and copy it by hand.');
    }
  }

  return (
    <div>
      <label htmlFor="private-link" className="block text-sm font-medium">
        Your private link
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id="private-link"
          readOnly
          value={url}
          onFocus={(event) => event.target.select()}
          className="min-w-0 flex-1 rounded-md border border-slate-400 bg-white px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={copy}
          className="rounded-md border border-slate-400 bg-white px-4 py-2 font-medium hover:bg-slate-100"
        >
          Copy
        </button>
      </div>
      <p role="status" className="mt-1 text-sm text-slate-700">
        {feedback}
      </p>
    </div>
  );
}
