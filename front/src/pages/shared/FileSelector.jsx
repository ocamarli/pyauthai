import React from 'react';
import { Box, Button, Typography, Paper } from '@mui/material';
import { FolderOpen as FolderOpenIcon } from '@mui/icons-material';

const FileSelector = ({ 
  onFileSelect, 
  disabled, 
  icon: Icon, 
  title, 
  description, 
  buttonText,
  acceptedExtensions = ""
}) => {
  const folderSelectorStyle = {
    border: '2px dashed #ccc',
    borderRadius: 2,
    p: 4,
    textAlign: 'center',
    transition: 'border-color 0.3s',
    '&:hover': {
      borderColor: 'primary.main'
    }
  };

  return (
    <Box sx={folderSelectorStyle}>
      <Icon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {description}
      </Typography>
      
      <Button
        variant="outlined"
        component="label"
        startIcon={<FolderOpenIcon />}
        size="large"
        disabled={disabled}
      >
        {buttonText}
        <input
          type="file"
          hidden
          webkitdirectory=""
          directory=""
          multiple
          onChange={onFileSelect}
          disabled={disabled}
          accept={acceptedExtensions}
        />
      </Button>
    </Box>
  );
};

export default FileSelector;