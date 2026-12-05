import { ArrowRight } from 'lucide-react';
import type { Board } from '../lib/schema';
import { roles, tasks } from '../lib/presentation';
const descriptions: Record<string,string> = {
  Beginner:'Writing, questions and search', 'Video editor':'Create and edit video',
  'Product manager':'Research and documents', 'Software engineer':'Code and websites',
  'Forward-deployed engineer':'Agents and apps', Designer:'Images and visuals',
};
export function WorkSelector({role,boardId,boards,onRole,onTask,ready}: {
  role:string;boardId:string;boards:Board[];onRole(value:string):void;onTask(value:string):void;ready:boolean;
}) {
  const available=boards.filter(board=>role==='all'||roles[role]?.includes(board.id));
  return <aside id="work" className="work-sidebar" aria-label="Choose your work" tabIndex={-1}>
    <div className="desktop-work"><h2 className="section-label">Your work</h2>
      <div className="work-list">{Object.keys(roles).map((item,index)=><button key={item} className="work-option" aria-pressed={role===item} onClick={()=>onRole(item)} disabled={!ready} title={item}>
        <span className="work-number" aria-hidden="true">{String(index+1).padStart(2,'0')}</span>
        <span><strong>{item==='Forward-deployed engineer'?'FDE':item}</strong><small>{descriptions[item]}</small></span>
        {role===item && <ArrowRight size={16} aria-hidden="true" />}
      </button>)}</div>
      <div className="task-section"><h2 className="section-label">Task</h2><div className="task-options">{available.map(board=><button key={board.id} aria-pressed={board.id===boardId} onClick={()=>onTask(board.id)} disabled={!ready}>{tasks[board.id]??board.title}</button>)}<button className="all-tasks" aria-pressed={role==='all'} onClick={()=>onRole(role==='all'?'Beginner':'all')} disabled={!ready}>{role==='all'?'Back to my work':'All tasks'}</button></div></div>
    </div>
    <div className="mobile-work"><label>Work category<select aria-label="Work category" value={role} onChange={event=>onRole(event.target.value)} disabled={!ready}><option value="all">All roles</option>{Object.keys(roles).map(item=><option key={item}>{item}</option>)}</select></label><label>Task<select aria-label="Task" value={boardId} onChange={event=>onTask(event.target.value)} disabled={!ready}>{available.map(board=><option key={board.id} value={board.id}>{tasks[board.id]??board.title}</option>)}</select></label></div>
  </aside>;
}
