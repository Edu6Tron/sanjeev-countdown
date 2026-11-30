import { useCountdown } from "../hooks/useCountdown";
import { padTwo } from "../lib/time";

interface CountdownDisplayProps {
  readonly title: string;
}

export function CountdownDisplay({ title }: CountdownDisplayProps) {
  const snapshot = useCountdown();

  if (snapshot.status === "done") {
    return (
      <section className="horizon-section" aria-labelledby="horizon-heading">
        <div className="milestone-panel">
          <p className="milestone-panel__date tabular"><span>June 16, 2031</span><span className="identity-header__tz">IST</span></p>
          <h2 id="horizon-heading" className="milestone-panel__title">
            You made it, {title}.
          </h2>
          <p className="milestone-panel__copy">
            Five years of work, faith, and fire — complete. Your private journal
            remains below.
          </p>
        </div>
      </section>
    );
  }

  const units = [
    { key: "years", value: snapshot.years, label: "Years" },
    { key: "months", value: snapshot.months, label: "Months" },
    { key: "days", value: snapshot.days, label: "Days" },
    { key: "hours", value: snapshot.hours, label: "Hours" },
    { key: "minutes", value: snapshot.minutes, label: "Minutes" },
    { key: "seconds", value: snapshot.seconds, label: "Seconds" },
  ] as const;

  const isPre = snapshot.status === "pre";
  const leadCopy = isPre
    ? "The five-year horizon opens in"
    : "Remaining to become who you are building toward";

  return (
    <section className="horizon-section" aria-labelledby="horizon-heading">
      <p id="horizon-heading" className="horizon-section__lead">
        {leadCopy}
      </p>

      <div
        className="clock-rail"
        role="timer"
        aria-label={
          isPre ? "Time until June 16, 2026" : "Time remaining until June 16, 2031"
        }
      >
        {units.map((unit) => (
          <div key={unit.key} className="clock-cell">
            <span className="clock-cell__value tabular">
              {padTwo(unit.value)}
            </span>
            <span className="clock-cell__label">{unit.label}</span>
          </div>
        ))}
      </div>

      <div className="progress-block">
        <div
          className="progress-track"
          role="progressbar"
          aria-label="Five-year horizon progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Number(snapshot.progressPercent.toFixed(2))}
        >
          <div
            className="progress-track__fill"
            style={{ width: `${snapshot.progressPercent}%` }}
          />
        </div>

        <div className="progress-meta">
          <span className="progress-meta__stat tabular">
            {isPre
              ? "Not started yet"
              : `${snapshot.progressPercent.toFixed(2)}% elapsed`}
          </span>
          <span className="progress-meta__days tabular">
            {isPre
              ? `${snapshot.totalDays.toLocaleString()} days ahead`
              : `Day ${snapshot.elapsedDays.toLocaleString()} of ${snapshot.totalDays.toLocaleString()}`}
          </span>
        </div>
      </div>
    </section>
  );
}
