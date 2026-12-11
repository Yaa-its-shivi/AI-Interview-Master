import { useState } from "react"
import { Link, useParams } from "react-router"
import FullPageLoader from "../../../components/FullPageLoader"
import { useReport } from "../hooks/useInterview"
import { SCORE_SUMMARY, scoreLevel } from "../constants"
import "../style/interview.scss"

const NAV_ITEMS = [
    { id: "technical", label: "Technical Questions", icon: (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>) },
    { id: "behavioral", label: "Behavioral Questions", icon: (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>) },
    { id: "roadmap", label: "Road Map", icon: (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11" /></svg>) },
]

function QuestionCard({ item, index }) {
    const [open, setOpen] = useState(false)
    return (
        <div className="q-card">
            <button type="button" className="q-card__header" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
                <span className="q-card__index">Q{index + 1}</span>
                <span className="q-card__question">{item.question}</span>
                <span className={`q-card__chevron ${open ? "q-card__chevron--open" : ""}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9" /></svg>
                </span>
            </button>
            {open && (
                <div className="q-card__body">
                    <div className="q-card__section">
                        <span className="q-card__tag q-card__tag--intention">Intention</span>
                        <p>{item.intention}</p>
                    </div>
                    <div className="q-card__section">
                        <span className="q-card__tag q-card__tag--answer">Model Answer</span>
                        <p>{item.answer}</p>
                    </div>
                </div>
            )}
        </div>
    )
}

function QuestionSection({ title, questions }) {
    return (
        <section>
            <div className="content-header">
                <h2>{title}</h2>
                <span className="content-header__count">{questions.length} questions</span>
            </div>
            {questions.length === 0 ? (
                <p className="empty-note">No questions in this report.</p>
            ) : (
                <div className="q-list">
                    {questions.map((q, i) => (
                        <QuestionCard key={i} item={q} index={i} />
                    ))}
                </div>
            )}
        </section>
    )
}

function RoadMapDay({ day }) {
    return (
        <div className="roadmap-day">
            <div className="roadmap-day__header">
                <span className="roadmap-day__badge">Day {day.day}</span>
                <h3 className="roadmap-day__focus">{day.focus}</h3>
            </div>
            <ul className="roadmap-day__tasks">
                {day.tasks.map((task, i) => (
                    <li key={i}>
                        <span className="roadmap-day__bullet" />
                        {task}
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default function Interview() {
    const [activeNav, setActiveNav] = useState("technical")
    const { interviewId } = useParams()
    const { report, loading, error } = useReport(interviewId)

    if (loading) {
        return <FullPageLoader message="Loading your interview plan..." />
    }

    if (error || !report) {
        return (
            <main className="full-page-message">
                <h1>{error || "Interview plan not found."}</h1>
                <Link to="/" className="button primary-button">Back to home</Link>
            </main>
        )
    }

    const level = scoreLevel(report.matchScore)

    return (
        <div className="interview-page">
            <div className="interview-layout">

                <nav className="interview-nav">
                    <div className="nav-content">
                        <h1 className="interview-nav__title">{report.title}</h1>
                        <p className="interview-nav__label">Sections</p>
                        {NAV_ITEMS.map((item) => (
                            <button
                                type="button"
                                key={item.id}
                                className={`interview-nav__item ${activeNav === item.id ? "interview-nav__item--active" : ""}`}
                                onClick={() => setActiveNav(item.id)}
                                aria-pressed={activeNav === item.id}
                            >
                                <span className="interview-nav__icon">{item.icon}</span>
                                {item.label}
                            </button>
                        ))}
                    </div>
                    <Link to="/" className="button primary-button interview-nav__back">
                        New interview plan
                    </Link>
                </nav>

                <div className="interview-divider" />

                <main className="interview-content">
                    {activeNav === "technical" && (
                        <QuestionSection title="Technical Questions" questions={report.technicalQuestions} />
                    )}

                    {activeNav === "behavioral" && (
                        <QuestionSection title="Behavioral Questions" questions={report.behavioralQuestions} />
                    )}

                    {activeNav === "roadmap" && (
                        <section>
                            <div className="content-header">
                                <h2>Preparation Road Map</h2>
                                <span className="content-header__count">{report.preparationPlan.length}-day plan</span>
                            </div>
                            <div className="roadmap-list">
                                {report.preparationPlan.map((day, i) => (
                                    <RoadMapDay key={`${day.day}-${i}`} day={day} />
                                ))}
                            </div>
                        </section>
                    )}
                </main>

                <div className="interview-divider" />

                <aside className="interview-sidebar">
                    <div className="match-score">
                        <p className="match-score__label">Match Score</p>
                        <div className={`match-score__ring score--${level}`}>
                            <span className="match-score__value">{report.matchScore}</span>
                            <span className="match-score__pct">%</span>
                        </div>
                        <p className={`match-score__sub score--${level}`}>{SCORE_SUMMARY[level]}</p>
                    </div>

                    <div className="sidebar-divider" />

                    <div className="skill-gaps">
                        <p className="skill-gaps__label">Skill Gaps</p>
                        {report.skillGaps.length === 0 ? (
                            <p className="empty-note">No major skill gaps found.</p>
                        ) : (
                            <div className="skill-gaps__list">
                                {report.skillGaps.map((gap, i) => (
                                    <span key={i} className={`skill-tag skill-tag--${gap.severity}`} title={`${gap.severity} severity`}>
                                        {gap.skill}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    )
}
