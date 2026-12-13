"use client";

import { Share2 } from "lucide-react";
import { useSyncExternalStore } from "react";

import { CopyButton } from "@/components/shared/copy-button";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const subscribe = () => () => {};

export function ShareDialog({ slug, title }: { slug: string; title: string }) {
  // The origin only exists in the browser; useSyncExternalStore avoids hydration mismatches.
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");
  const url = `${origin}/quiz/${slug}`;
  const text = `Think you can beat me at "${title}"? Play on Quizzy:`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">
          <Share2 aria-hidden="true" /> Share
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share this quiz</DialogTitle>
          <DialogDescription>Anyone with the link or code can play. No account needed.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-extrabold text-muted-foreground">Quiz code</span>
          <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-foreground bg-secondary px-5 py-3">
            <span className="font-display text-4xl font-bold tracking-[0.25em]">{slug}</span>
            <CopyButton value={slug} />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="share-url" className="text-sm font-extrabold text-muted-foreground">
            Link
          </label>
          <div className="flex gap-3">
            <input
              id="share-url"
              readOnly
              value={url}
              onFocus={(e) => e.currentTarget.select()}
              className="h-12 min-w-0 flex-1 rounded-xl border-2 border-input bg-card px-4 font-bold"
            />
            <CopyButton value={url} label="Copy link" variant="default" />
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline" size="sm">
            <a href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">
              X / Twitter
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">
              Telegram
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
