'use client';
import { Button, ConfirmDialog, Dialog, Field, Textarea, TypeToConfirmDialog } from '@coconutos/ui';

export default function DialogDemo() {
  return (
    <div className="demo-row">
      <Dialog
        title="Send invoice"
        description="INV-0142 goes to Al Noor Dental on WhatsApp and email."
        trigger={<Button variant="primary">Send invoice</Button>}
        footer={<Button variant="primary">Send</Button>}
        showClose
      >
        <Field label="Message"><Textarea defaultValue="Assalam o Alaikum, please find the invoice attached." /></Field>
      </Dialog>
      <ConfirmDialog
        title="Delete INV-0142?"
        tone="danger"
        confirmLabel="Delete invoice"
        onConfirm={() => new Promise((r) => setTimeout(r, 800))}
        trigger={<Button variant="danger-outline">Delete</Button>}
      >
        This can't be undone. The client keeps any copy already sent.
      </ConfirmDialog>
      <TypeToConfirmDialog
        title="Delete the workspace?"
        word="DELETE"
        confirmLabel="Delete workspace"
        onConfirm={() => {}}
        trigger={<Button variant="danger">Delete workspace</Button>}
      >
        Every client, invoice and file in Coconut Studio is removed after 30 days.
      </TypeToConfirmDialog>
    </div>
  );
}
