'use client';

import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';

type Bug = {
  id: string;
  key: string;
  title: string;
  description: string;
  priority: string;
  severity: string;
  status: string;
  type: string;
  assignee?: {
    id: string;
    name: string;
    avatar: string;
  };
  labels: Array<{
    id: string;
    name: string;
    color: string;
  }>;
  _count: {
    comments: number;
    attachments: number;
  };
};

const statusColumns = [
  { id: 'TODO', title: 'To Do', color: 'bg-gray-200' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'bg-blue-200' },
  { id: 'IN_REVIEW', title: 'In Review', color: 'bg-purple-200' },
  { id: 'TESTING', title: 'Testing', color: 'bg-yellow-200' },
  { id: 'RESOLVED', title: 'Resolved', color: 'bg-green-200' },
];

const priorityColors: Record<string, string> = {
  CRITICAL: 'border-l-4 border-red-600',
  HIGH: 'border-l-4 border-orange-500',
  MEDIUM: 'border-l-4 border-yellow-500',
  LOW: 'border-l-4 border-green-500',
};

const priorityIcons: Record<string, string> = {
  CRITICAL: '🔴',
  HIGH: '🟠',
  MEDIUM: '🟡',
  LOW: '🟢',
};

export default function KanbanBoard() {
  const [bugs, setBugs] = useState<Bug[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      fetchBugs();
    }
  }, [selectedProject]);

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects');
      const data = await response.json();
      setProjects(data.projects || []);
      if (data.projects?.length > 0) {
        setSelectedProject(data.projects[0].id);
      }
    } catch (error) {
      console.error('Failed to fetch projects:', error);
    }
  };

  const fetchBugs = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/bugs?project=${selectedProject}&pageSize=100`);
      const data = await response.json();
      setBugs(data.bugs || []);
    } catch (error) {
      console.error('Failed to fetch bugs:', error);
    } finally {
      setLoading(false);
    }
  };

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    const newStatus = destination.droppableId;

    // Optimistically update UI
    setBugs(prevBugs =>
      prevBugs.map(bug =>
        bug.id === draggableId ? { ...bug, status: newStatus } : bug
      )
    );

    // Update on server
    try {
      await fetch(`/api/bugs/${draggableId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch (error) {
      console.error('Failed to update bug status:', error);
      // Revert on error
      fetchBugs();
    }
  };

  const getBugsByStatus = (status: string) => {
    return bugs.filter(bug => bug.status === status);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading Kanban Board...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Kanban Board</h1>

          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700">Project:</label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {projects.map(project => (
                <option key={project.id} value={project.id}>
                  {project.name} ({project._count.bugs} bugs)
                </option>
              ))}
            </select>
          </div>
        </div>

        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-5 gap-4 overflow-x-auto">
            {statusColumns.map(column => {
              const columnBugs = getBugsByStatus(column.id);

              return (
                <div key={column.id} className="flex flex-col min-w-[280px]">
                  <div className={`${column.color} px-4 py-3 rounded-t-lg`}>
                    <h2 className="font-semibold text-gray-800">
                      {column.title}
                      <span className="ml-2 px-2 py-1 bg-white rounded-full text-sm">
                        {columnBugs.length}
                      </span>
                    </h2>
                  </div>

                  <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 p-2 rounded-b-lg border-2 border-t-0 min-h-[500px] ${
                          snapshot.isDraggingOver ? 'bg-blue-50 border-blue-300' : 'bg-gray-100 border-gray-200'
                        }`}
                      >
                        {columnBugs.map((bug, index) => (
                          <Draggable key={bug.id} draggableId={bug.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`bg-white p-4 mb-3 rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-grab ${
                                  priorityColors[bug.priority]
                                } ${snapshot.isDragging ? 'shadow-xl rotate-2' : ''}`}
                              >
                                <div className="flex items-start justify-between mb-2">
                                  <span className="text-xs font-medium text-gray-500">{bug.key}</span>
                                  <span className="text-lg">{priorityIcons[bug.priority]}</span>
                                </div>

                                <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">
                                  {bug.title}
                                </h3>

                                {bug.labels.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mb-2">
                                    {bug.labels.slice(0, 2).map(label => (
                                      <span
                                        key={label.id}
                                        className="px-2 py-1 text-xs rounded-full text-white"
                                        style={{ backgroundColor: label.color }}
                                      >
                                        {label.name}
                                      </span>
                                    ))}
                                    {bug.labels.length > 2 && (
                                      <span className="px-2 py-1 text-xs rounded-full bg-gray-200 text-gray-700">
                                        +{bug.labels.length - 2}
                                      </span>
                                    )}
                                  </div>
                                )}

                                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                                  <div className="flex items-center gap-2 text-xs text-gray-500">
                                    {bug._count.comments > 0 && (
                                      <span className="flex items-center gap-1">
                                        💬 {bug._count.comments}
                                      </span>
                                    )}
                                    {bug._count.attachments > 0 && (
                                      <span className="flex items-center gap-1">
                                        📎 {bug._count.attachments}
                                      </span>
                                    )}
                                  </div>

                                  {bug.assignee && (
                                    <div className="flex items-center">
                                      <img
                                        src={bug.assignee.avatar}
                                        alt={bug.assignee.name}
                                        className="w-6 h-6 rounded-full border-2 border-white"
                                        title={bug.assignee.name}
                                      />
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      </div>
    </div>
  );
}
