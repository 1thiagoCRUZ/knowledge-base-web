import { useParams } from 'react-router'
import { useTimer } from '../../features/pomodoro/timer'
import { PlanDetail } from '../../features/study-plans/components/PlanDetail'
import { toast } from '../../lib/toast'

export default function Plan() {
  const id = Number(useParams().id)
  const timer = useTimer()
  return (
    <PlanDetail key={id} id={id} onFocus={(topic) => {
      timer.start({ topicId: topic.id, label: topic.title })
      toast(`Foco iniciado: ${topic.title}`)
    }} />
  )
}
