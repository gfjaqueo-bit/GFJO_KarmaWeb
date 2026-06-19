import { useState, useEffect } from 'react'
import { getMisSesiones, getMisPacientes } from '../services/sesionService'
import { toast } from 'react-toastify'

export function useSesiones(tipo = 'paciente') {
  const [sesiones, setSesiones] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchFn = tipo === 'especialista' ? getMisPacientes : getMisSesiones

    fetchFn()
      .then((res) => setSesiones(res.data))
      .catch((err) => {
        setError(err.message)
        toast.error('Error al cargar las sesiones')
      })
      .finally(() => setLoading(false))
  }, [tipo])

  return { sesiones, setSesiones, loading, error }
}
