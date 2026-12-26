import { ArrowUpRight, Bookmark, BookmarkCheck, Clock3, MessageCircle } from "lucide-react";
import type { RankedIssue } from "../ranking/rankIssues";
import { exactDateTime, relativeTimeFromNow } from "../utils/dates";
import { extractRepositoryName } from "../utils/repository";

interface IssueCardProps {
  rankedIssue: RankedIssue;
  isSaved: boolean;
  onToggleSave: (rankedIssue: RankedIssue) => void;
}

export default function IssueCard({ rankedIssue, isSaved, onToggleSave }: IssueCardProps) {
  const { issue } = rankedIssue;
  const repository = extractRepositoryName(issue.repository_url);
  const updatedLabel = relativeTimeFromNow(issue.updated_at);
  const exactUpdated = exactDateTime(issue.updated_at);

  return (
    <article className="issue-card compact-issue-card" tabIndex={0} aria-label={`${repository} issue number ${issue.number}`}>
      <span className="github-avatar" aria-hidden="true">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      </span>
      <div className="issue-main">
        <p className="repo-line compact-repo-line">{repository} <span aria-hidden="true">•</span> #{issue.number}</p>
        <div className="issue-meta">
          <span title={exactUpdated} aria-label={`Updated ${exactUpdated}`}>
            <Clock3 size={13} aria-hidden="true" />
            Updated {updatedLabel.toLowerCase()}
          </span>
          <span>
            <MessageCircle size={13} aria-hidden="true" />
            {issue.comments} {issue.comments === 1 ? "comment" : "comments"}
          </span>
        </div>
      </div>
      <div className="card-footer">
        <button
          className={`save-bounty-button ${isSaved ? "is-saved" : ""}`}
          type="button"
          aria-label={isSaved ? `Remove ${repository} issue ${issue.number} from saved bounties` : `Save ${repository} issue ${issue.number}`}
          title={isSaved ? "Remove from saved" : "Save bounty"}
          onClick={() => onToggleSave(rankedIssue)}
        >
          {isSaved ? <BookmarkCheck size={13} aria-hidden="true" /> : <Bookmark size={13} aria-hidden="true" />}
        </button>
        <a
          className="secondary-button github-link"
          href={issue.html_url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${repository} issue ${issue.number} on GitHub`}
          title="Open on GitHub"
        >
          <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
