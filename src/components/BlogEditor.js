import { Button, Card, Divider, Flex, Input, Typography } from 'antd';
import TextArea from 'antd/es/input/TextArea';
import React, { useState } from 'react';
import { SaveOutlined, EditOutlined, ExportOutlined, CloseCircleOutlined, BackwardOutlined, EyeOutlined } from "@ant-design/icons";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';

const BlogEditor = ({ title, setTitle, content, setContent, isEditing, handleSave, handleEdit, keyword, handleSaveChanges, handleCancelEdit, post }) => {
  const handleExport = (text, filename) => {
    const element = document.createElement("a");
    const file = new Blob([text], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${filename}.txt`;
    document.body.appendChild(element);
    element.click();
  };
  const [isPreview, setIsPreview] = useState(false);

  return (
    <div className="mt-6 p-4 border rounded bg-gray-100 prose max-w-none">
      <Card style={{
        marginTop: 10
      }}>
        {isEditing ? (
          <>
            <Typography.Text type="secondary" color='blue'>
              {!isPreview ? 'Bạn đang chỉnh sửa bài viết' : 'Bạn đang xem trước bài viết'}
            </Typography.Text>
            <Divider size='small' />

            {isPreview ? (<>
              <div className="p-4 border rounded bg-white">
                <ReactMarkdown
                  children={content}
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                />
              </div>
            </>) : (
              <TextArea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                style={{ height: "750px" }}
              ></TextArea>
            )}
          </>
        ) : (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw]}
          >
            {content}
          </ReactMarkdown>
        )}
      </Card>

      <Flex gap="large" style={{ margin: "10px 0" }}>
        {!isEditing ? (
          <>
            <Button
              color="pink"
              variant="solid"
              icon={<SaveOutlined />}
              onClick={handleSave}
              className="bg-green-500 text-white p-2 rounded mr-2"
            >
              Lưu bài viết
            </Button>

            <Button
              icon={<EditOutlined />}
              color="purple"
              variant="solid"
              onClick={handleEdit}
              className="bg-yellow-500 text-white p-2 rounded"
            >
              Chỉnh sửa bài Viết
            </Button>
            <Button
              color="cyan"
              variant="solid"
              icon={<ExportOutlined />}
              onClick={() => handleExport(content, keyword)}
              className="bg-purple-500 text-white p-2 rounded ml-2"
            >
              Xuất file
            </Button>
          </>
        ) : (
          <>
            <Button
              color="default"
              variant="solid"
              icon={<CloseCircleOutlined />}
              onClick={handleCancelEdit}
              className="bg-green-500 text-white p-2 rounded mr-2"
            >
              Hủy thay đổi
            </Button>

            <Button
              icon={<SaveOutlined />}
              color="primary"
              variant="solid"
              onClick={handleSaveChanges}
              className="bg-yellow-500 text-white p-2 rounded"
            >
              Lưu thay đổi
            </Button>
            <Button
              onClick={() => setIsPreview(!isPreview)}
              className="mb-2"
              icon={isPreview ? <BackwardOutlined /> : <EyeOutlined />}
            >
              {isPreview ? "Trở về chỉnh sửa" : "Xem trước"}
            </Button>

          </>
        )}
      </Flex>
    </div>
  );
};

export default BlogEditor;