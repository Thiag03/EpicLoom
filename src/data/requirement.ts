export type NodeType = 'EP' | 'FE' | 'US' | 'TA'

export type TreeNode = {
  id: string
  type: NodeType
  title: string
  children?: TreeNode[]
}

export const tree: TreeNode = {
  id: 'ep1',
  type: 'EP',
  title: 'Gestión de solicitudes',
  children: [
    {
      id: 'fe1',
      type: 'FE',
      title: 'Registro de solicitudes',
      children: [
        {
          id: 'us1',
          type: 'US',
          title: 'Crear una solicitud',
          children: [
            { id: 'ta1', type: 'TA', title: 'Construir formulario' },
            { id: 'ta2', type: 'TA', title: 'Validar campos' },
          ],
        },
        {
          id: 'us2',
          type: 'US',
          title: 'Adjuntar documentos',
          children: [
            { id: 'ta3', type: 'TA', title: 'Cargar archivos' },
            { id: 'ta4', type: 'TA', title: 'Validar formato' },
          ],
        },
      ],
    },
    {
      id: 'fe2',
      type: 'FE',
      title: 'Seguimiento de solicitudes',
      children: [
        {
          id: 'us3',
          type: 'US',
          title: 'Consultar el estado',
          children: [
            { id: 'ta5', type: 'TA', title: 'Listar solicitudes' },
            { id: 'ta6', type: 'TA', title: 'Mostrar estados' },
          ],
        },
        {
          id: 'us4',
          type: 'US',
          title: 'Recibir notificaciones',
          children: [
            { id: 'ta7', type: 'TA', title: 'Configurar eventos' },
            { id: 'ta8', type: 'TA', title: 'Enviar correos' },
          ],
        },
      ],
    },
  ],
}

export const storyDetail = {
  code: 'US-01',
  description:
    'Como cliente, quiero registrar una solicitud de soporte con un título, una categoría y una descripción para que el equipo pueda atender mi necesidad y darle seguimiento.',
  criteria: [
    'Dado un cliente autenticado, cuando completa los campos obligatorios y envía la solicitud, entonces se crea un registro con un identificador único.',
    'Si falta un campo obligatorio, se muestra un mensaje y no se envía la solicitud.',
    'Al crear la solicitud, el estado inicial es «Nueva» y se confirma su recepción.',
  ],
  tasks: ['Construir formulario de solicitud', 'Validar campos obligatorios y mensajes de error'],
}