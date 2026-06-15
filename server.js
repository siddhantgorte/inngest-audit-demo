import express from 'express'
import 'dotenv/config'
import { todos, createTodo, getTodo, deleteTodo, updateTodo, auditLog } from './store.js'
import { serve } from 'inngest/express'
import { inngest } from './inngest/client.js'
import { onTodoCreated, onTodoDeleted, onTodoUpdated } from './inngest/functions.js'

const app = express()
app.use(express.json())

app.use(
    '/api/inngest',
    // serve(inngest, [onTodoCreated])
    serve({
        client: inngest,
        functions: [onTodoCreated, onTodoDeleted, onTodoUpdated]
    })
)

app.get('/todos', (req, res) => {
    res.json(todos)
}) 

app.get('/audit', (req, res) => {
    res.json(auditLog)
})

app.get('/todos/:id', (req, res) => {
    const id = parseInt(req.params.id)

    const todo = getTodo(id)

    if (!todo) {
        return res.status(404).json({
            error: 'Todo not found'
        })
    }

    res.json(todo)
})

app.post('/todos', async (req, res) => {
    const {title} = req.body
    if (!title) return res.status(400).json({ error: 'Title is required'})
    const todo = createTodo(title)
    await inngest.send(
        {
            name: 'todo/created',
            data: { todo },
        }
    )
    res.status(201).json(todo)
})

app.delete('/todos/:id', async (req, res) => {
    const id = parseInt(req.params.id)
    const todo = deleteTodo(id)
    if (!todo) {
        return res.status(404).json({error: 'Todo not found'})
    }
    await inngest.send({
        name: 'todo/deleted',
        data: {todo}
    })
    res.json(todo)
})

app.patch('/todos/:id', async (req, res) => {
    const id =parseInt(req.params.id)
    const todo = updateTodo(id, req.body)

    if (!todo) {
        return res.status(404).json({
            error: 'Todo not found'
        })
    }

    await inngest.send({
        name: 'todo/updated',
        data: { todo }
    })
    res.json(todo)
})

app.listen(3000, () => {
    console.log(`Server is running on http://localhost:3000`);
})