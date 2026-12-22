import MoveCard from './MoveCard.jsx';

const TEXT = { win: 'YOU WIN!', lose: 'YOU LOSE!', draw: "IT'S A DRAW" };
const COLOR = { win: 'text-emerald-300', lose: 'text-rose-300', draw: 'text-amber-300' };

export default function GameResult({ playerMove, computerMove, result }) {
  return (
    <div className="text-center">
      <div className="flex flex-wrap items-center justify-center gap-6">
        <div>
          <p className="mb-2 text-indigo-200">You</p>
          <MoveCard name={playerMove} big highlight={result === 'win' ? 'border-emerald-300' : ''} />
        </div>
        <span className="text-2xl text-indigo-300">vs</span>
        <div>
          <p className="mb-2 text-indigo-200">Computer</p>
          <MoveCard name={computerMove} big highlight={result === 'lose' ? 'border-rose-300' : ''} />
        </div>
      </div>
      <p className={`mt-6 text-4xl font-bold ${COLOR[result]}`}>{TEXT[result]}</p>
    </div>
  );
}