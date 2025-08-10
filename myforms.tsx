import { useEffect, useState } from "react";
import { Box, Typography, Button, List, ListItem, IconButton } from "@mui/material";
import { Link } from "react-router-dom";
import DeleteIcon from "@mui/icons-material/Delete";

export default function MyForms() {
  const [forms, setForms] = useState<any[]>([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("upliance_forms") || "[]");
    setForms(saved);
  }, []);

  const handleDelete = (id: string) => {
    if (!window.confirm("Delete this form?")) return;
    const saved = JSON.parse(localStorage.getItem("upliance_forms") || "[]").filter((f: any) => f.id !== id);
    localStorage.setItem("upliance_forms", JSON.stringify(saved));
    setForms(saved);
  };

  if (!forms.length) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>No saved forms yet. Create one first.</Typography>
        <Button component={Link} to="/create" variant="contained" sx={{ mt: 2 }}>
          Go to Create Page
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>My Saved Forms</Typography>
      <List>
        {forms.map((f) => (
          <ListItem key={f.id} sx={{ display: "flex", justifyContent: "space-between" }}>
            <div>
              <strong>{f.name}</strong>
              <br />
              <small>{new Date(f.createdAt).toLocaleString()}</small>
            </div>
            <div>
              <Button component={Link} to={`/create/${f.id}`} variant="outlined" sx={{ mr: 1 }}>
                Edit
              </Button>
              <Button component={Link} to={`/preview/${f.id}`} variant="contained" sx={{ mr: 1 }}>
                Preview
              </Button>
              <IconButton color="error" onClick={() => handleDelete(f.id)}>
                <DeleteIcon />
              </IconButton>
            </div>
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
