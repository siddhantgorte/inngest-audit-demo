import { inngest } from './client.js'
import { auditLog } from '../store.js'

export const onTodoCreated = inngest.createFunction(
    {
        id: 'on-todo-created',
        triggers: [{ event: 'todo/created' }]
    },
    async ( { event, step } ) => {
        await step.run( 'audit', async () => {
            auditLog.push( {
                action: 'created',
                todoId: event.data.todo.id,
                title: event.data.todo.title,
                timestamp: new Date().toString(),
            } )
            return {
                success: true,
            }
        } )
    }
)

export const onTodoDeleted = inngest.createFunction(
    {
        id: 'on-todo-deleted',
        retries: 2,
        triggers: [{ event: 'todo/deleted' }]
    },
    async ( { event, step, attempt } ) => {
        const id = event.data.todo.id

        await step.run( 'cleanup', async () => {
            if ( attempt === 0 ) {
                // Simulate a failure on first attempt
                throw new Error( `Failed to clean up after deleting todo ${id}` )
            }
            return 'cleaned up successfully'
        } )

        await step.run( 'audit', async () => {
            auditLog.push( {
                action: 'deleted',
                todoId: id,
                timestamp: new Date().toISOString()
            } )
            return {success: true}
        } )
    }
)

export const onTodoUpdated = inngest.createFunction(
    {
        id: 'on-todo-updated',
        triggers: [
            {
                event: 'todo/updated'
            }
        ]
    },
    async ({ event, step }) => {
        await step.run('audit-update', async () => {
            auditLog.push({
                action: 'updated',
                todoId: event.data.todo.id,
                title: event.data.todo.title,
                completed: event.data.todo.completed,
                timestamp: new Date().toISOString()
            })

            return { success: true }
        })
    }
)
