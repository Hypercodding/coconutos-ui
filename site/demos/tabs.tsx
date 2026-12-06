'use client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@coconutos/ui';

export default function TabsDemo() {
  return (
    <div className="demo-stack">
      <Tabs defaultValue="all">
        <TabsList aria-label="Invoices">
          <TabsTrigger value="all" count={14}>All</TabsTrigger>
          <TabsTrigger value="overdue" count={3} countTone="danger">Overdue</TabsTrigger>
          <TabsTrigger value="drafts" count={2}>Drafts</TabsTrigger>
        </TabsList>
        <TabsContent value="all"><p className="demo-muted">14 invoices</p></TabsContent>
        <TabsContent value="overdue"><p className="demo-muted">3 overdue</p></TabsContent>
        <TabsContent value="drafts"><p className="demo-muted">2 drafts</p></TabsContent>
      </Tabs>
      <Tabs defaultValue="week" variant="pill">
        <TabsList aria-label="Range">
          <TabsTrigger value="week">This week</TabsTrigger>
          <TabsTrigger value="month">This month</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
