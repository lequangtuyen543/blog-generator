import { Button, Empty, Flex, Popconfirm, Space, Tooltip } from 'antd';
import React from 'react';
import { Typography } from "antd";
import { EyeOutlined, DeleteOutlined } from '@ant-design/icons'
import Highlighter from "react-highlight-words";
import removeMarkdown from 'remove-markdown';

const { Text } = Typography;

const BlogHistory = ({
  history,
  onSelectHistory,
  onDeleteHistory,
  handleDelete,
  searchKeyword,
}) => {
  history = [...history].reverse();

  const filteredHistory = history.filter((item) =>
    item.title.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  return (
    <>
      {filteredHistory.length > 0 ? (
        <>
          <ul
            style={{
              padding: "0",
            }}
          >
            {filteredHistory.map((item, index) => (
              <>
                <li
                  key={index}
                  style={{
                    listStyle: "none",
                    paddingBottom: 10,
                    marginBottom: 10,
                  }}
                >
                  <Space direction="vertical">
                    <Text>
                      <Highlighter
                        highlightClassName="highlight"
                        searchWords={[searchKeyword]}
                        autoEscape={true}
                        textToHighlight={removeMarkdown(item.title)}
                      />
                    </Text>
                    <Text type="secondary">
                      {new Date(item.timestamp).toLocaleString("vi-VN")}
                    </Text>
                  </Space>
                  <Flex gap="small">
                    <Button
                      color="primary"
                      variant="outlined"
                      icon={<EyeOutlined />}
                      onClick={() => onSelectHistory(item)}
                    >
                      Xem
                    </Button>

                    <Popconfirm
                      title="Xác nhận xoá?"
                      onConfirm={() => onDeleteHistory(index)}
                      okText="Xoá"
                      cancelText="Huỷ"
                    >
                      <Button
                        color="danger"
                        variant="outlined"
                        icon={<DeleteOutlined />}
                        onClick={handleDelete}
                      >
                        Xoá
                      </Button>
                    </Popconfirm>
                  </Flex>
                </li>
              </>
            ))}
          </ul>
        </>
      ) : (
        <>
          <Empty description="Không tìm thấy bài viết phù hợp" />
        </>
      )}
    </>
  );
};

export default BlogHistory;