import React from 'react'
import { CalendarDays, Clock3, Video, Stethoscope } from 'lucide-react'

const colours = { booked: 'blue', 'checked-in': 'teal', 'in-consultation': 'orange', completed: 'green', cancelled: 'grey' }

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel, busy }) {
  const formatted = date.slice(0, 10).split('-').reverse().join('/')
  return <article className="card">
    <div className="row"><small>#{appointmentNo}</small><span className={'badge ' + colours[status]}>{status}</span></div>
    <div className="doctor"><i><Stethoscope/></i><div><h3>{doctorName}</h3>
      {visitType === 'video' ? <span className="video"><Video size={15}/> VIDEO</span> : 'In-person'}</div></div>
    <div className="details"><CalendarDays size={17}/>{formatted}<Clock3 size={17}/>{timeSlot}</div>
    <div className="row bottom"><strong>₹{fee}</strong>
      {status === 'booked' && <button className="cancel" disabled={busy} onClick={() => onCancel(appointmentNo)}>{busy ? 'Cancelling…' : 'Cancel'}</button>}
    </div>
  </article>
}
